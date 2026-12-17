import { and, eq, inArray, notExists, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';

import type { Database } from '@/db/client';
import { bookings, bookingSeats, payments, seatHolds, showtimes, showtimeSeats, tickets } from '@/db/schema';
import { newTicketCode } from '@/features/bookings/codes';
import type { PaymentProvider, ProviderPayment } from '@/features/payments/razorpay';
import { lockSeats } from '@/features/seats/lock';
import type { PublishSeats } from '@/features/seats/service';
import { logger } from '@/lib/logger';

type Outcome = { confirmed: boolean; showtimeId: string; seatIds: string[] };

export function createSettlement(db: Database, provider: PaymentProvider, publish: PublishSeats) {
  async function receivedPayment(orderId: string): Promise<ProviderPayment | null> {
    const found = await provider.orderPayments(orderId);
    const captured = found.find((payment) => payment.status === 'captured');
    if (captured) return captured;

    const authorized = found.find((payment) => payment.status === 'authorized');
    if (!authorized) return null;
    try {
      await provider.capture(authorized);
      return authorized;
    } catch (error) {
      const again = (await provider.orderPayments(orderId)).find((payment) => payment.status === 'captured');
      if (again) return again;
      throw error;
    }
  }

  function applyPayment(bookingId: string, holdId: string, chargeId: string, paymentId: string) {
    return db.transaction(async (tx): Promise<Outcome | null> => {
      await tx.select({ id: seatHolds.id }).from(seatHolds).where(eq(seatHolds.id, holdId)).for('update');
      const [booking] = await tx
        .select({ status: bookings.status, showtimeId: bookings.showtimeId })
        .from(bookings)
        .where(eq(bookings.id, bookingId))
        .for('update');
      if (!booking || (booking.status !== 'pending_payment' && booking.status !== 'expired')) return null;

      const { showtimeId } = booking;
      const bought = await tx
        .select({ seatId: bookingSeats.seatId })
        .from(bookingSeats)
        .where(eq(bookingSeats.bookingId, bookingId));
      const seatIds = bought.map(({ seatId }) => seatId);
      const theseSeats = and(eq(showtimeSeats.showtimeId, showtimeId), inArray(showtimeSeats.seatId, seatIds));
      const locked = await lockSeats(tx, theseSeats);
      const [show] = await tx
        .select({ status: showtimes.status })
        .from(showtimes)
        .where(eq(showtimes.id, showtimeId));
      const confirmed =
        show?.status === 'scheduled' &&
        locked.length === seatIds.length &&
        locked.every((seat) => seat.status === 'available' || seat.holdId === holdId);

      await tx.update(payments).set({ status: 'succeeded', providerRef: paymentId }).where(eq(payments.id, chargeId));
      if (confirmed) {
        await tx.update(showtimeSeats).set({ status: 'booked', holdId: null, bookingId }).where(theseSeats);
        await tx.update(seatHolds).set({ status: 'converted' }).where(eq(seatHolds.id, holdId));
        await tx.insert(tickets).values({ bookingId, code: newTicketCode() });
      }
      await tx
        .update(bookings)
        .set(
          confirmed
            ? { status: 'confirmed', confirmedAt: sql`now()` }
            : { status: 'cancelled', cancelledAt: sql`now()` },
        )
        .where(eq(bookings.id, bookingId));
      return { confirmed, showtimeId, seatIds };
    });
  }

  async function settle(bookingId: string): Promise<void> {
    const [charge] = await db
      .select({
        id: payments.id,
        orderId: payments.providerRef,
        amountMinor: payments.amountMinor,
        currency: payments.currency,
        holdId: bookings.holdId,
      })
      .from(payments)
      .innerJoin(bookings, eq(bookings.id, payments.bookingId))
      .where(and(eq(payments.bookingId, bookingId), eq(payments.kind, 'charge'), eq(payments.status, 'pending')));
    if (!charge) return;

    const payment = await receivedPayment(charge.orderId);
    if (!payment) return;
    if (payment.amount !== charge.amountMinor || payment.currency !== charge.currency) {
      throw new Error(`Payment ${payment.id} does not match booking ${bookingId}`);
    }

    const outcome = await applyPayment(bookingId, charge.holdId, charge.id, payment.id);
    if (!outcome) return;
    if (outcome.confirmed) {
      publish({
        showtimeId: outcome.showtimeId,
        changes: outcome.seatIds.map((seatId) => ({ seatId, availability: 'taken' })),
      });
    } else {
      logger.warn({ bookingId }, 'Paid after the seats were gone, refunding');
      await refund(bookingId);
    }
  }

  async function refund(bookingId: string): Promise<void> {
    const [charge] = await db
      .select({ paymentId: payments.providerRef, amountMinor: payments.amountMinor, currency: payments.currency })
      .from(payments)
      .where(and(eq(payments.bookingId, bookingId), eq(payments.kind, 'charge'), eq(payments.status, 'succeeded')));
    if (!charge) return;

    const result = await provider.refund(charge.paymentId);
    await db.transaction(async (tx) => {
      await tx
        .insert(payments)
        .values({
          bookingId,
          kind: 'refund',
          provider: 'razorpay',
          providerRef: result.id,
          amountMinor: charge.amountMinor,
          currency: charge.currency,
          status: result.status === 'processed' ? 'succeeded' : result.status,
        })
        .onConflictDoNothing({ target: payments.providerRef });
      await tx
        .update(bookings)
        .set({ status: 'refunded' })
        .where(and(eq(bookings.id, bookingId), eq(bookings.status, 'cancelled')));
    });
  }

  async function reconcile(): Promise<void> {
    await db
      .update(payments)
      .set({ status: 'failed' })
      .where(
        and(
          eq(payments.kind, 'charge'),
          eq(payments.status, 'pending'),
          sql`${payments.createdAt} < now() - interval '1 hour'`,
        ),
      );
    const unpaid = await db
      .select({ bookingId: payments.bookingId })
      .from(payments)
      .where(
        and(
          eq(payments.kind, 'charge'),
          eq(payments.status, 'pending'),
          sql`${payments.createdAt} < now() - interval '20 seconds'`,
        ),
      );
    const refunds = alias(payments, 'refunds');
    const unrefunded = await db
      .select({ bookingId: payments.bookingId })
      .from(payments)
      .innerJoin(bookings, eq(bookings.id, payments.bookingId))
      .where(
        and(
          eq(bookings.status, 'cancelled'),
          eq(payments.kind, 'charge'),
          eq(payments.status, 'succeeded'),
          notExists(
            db
              .select({ id: refunds.id })
              .from(refunds)
              .where(and(eq(refunds.bookingId, bookings.id), eq(refunds.kind, 'refund'))),
          ),
        ),
      );

    const work = [
      ...unpaid.map(({ bookingId }) => ({ bookingId, run: settle })),
      ...unrefunded.map(({ bookingId }) => ({ bookingId, run: refund })),
    ];
    for (const { bookingId, run } of work) {
      try {
        await run(bookingId);
      } catch (error) {
        logger.error({ err: error, bookingId }, 'Checking a payment failed');
      }
    }
  }

  return { settle, refund, reconcile };
}
