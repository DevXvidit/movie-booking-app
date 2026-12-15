import type { Booking, BookingCheckout, BookingList } from '@movie-booking/shared';
import { and, eq, gt, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import {
  bookings,
  bookingSeats,
  cinemas,
  partners,
  paymentEvents,
  payments,
  seatHolds,
  seats,
  showtimePrices,
  showtimes,
  showtimeSeats,
} from '@/db/schema';
import { cancelConfirmedBooking } from '@/features/bookings/cancel';
import { newBookingReference } from '@/features/bookings/codes';
import { platformCommission, withConvenienceFee } from '@/features/bookings/pricing';
import { readBooking, readBookings } from '@/features/bookings/read';
import { createSettlement } from '@/features/bookings/settle';
import type { PaymentProvider } from '@/features/payments/razorpay';
import type { PublishSeats } from '@/features/seats/service';
import { AppError } from '@/lib/app-error';
import { logger } from '@/lib/logger';

export type PaymentEvent = { id: string; type: string; orderId: string | null; payload: unknown };

export type BookingsService = {
  start: (userId: string, holdId: string) => Promise<BookingCheckout>;
  checkPayment: (userId: string, bookingId: string) => Promise<Booking | null>;
  list: (userId: string) => Promise<BookingList>;
  cancel: (userId: string, bookingId: string) => Promise<Booking | null>;
  handleEvent: (event: PaymentEvent) => Promise<void>;
  reconcile: () => Promise<void>;
};

const holdExpired = () => new AppError(409, 'hold_expired', 'Your seats are no longer held');

export function createBookingsService(
  db: Database,
  provider: PaymentProvider | null,
  publish: PublishSeats,
): BookingsService {
  const settlement = provider && createSettlement(db, provider, publish);

  function findOrCreateBooking(userId: string, holdId: string): Promise<string> {
    return db.transaction(async (tx) => {
      const [hold] = await tx
        .select({ showtimeId: seatHolds.showtimeId })
        .from(seatHolds)
        .where(
          and(
            eq(seatHolds.id, holdId),
            eq(seatHolds.userId, userId),
            eq(seatHolds.status, 'active'),
            gt(seatHolds.expiresAt, sql`now()`),
          ),
        )
        .for('update');
      if (!hold) throw holdExpired();

      const [existing] = await tx.select({ id: bookings.id }).from(bookings).where(eq(bookings.holdId, holdId));
      if (existing) return existing.id;

      const held = await tx
        .select({
          seatId: seats.id,
          seatType: seats.seatType,
          rowLabel: seats.rowLabel,
          number: seats.number,
          priceMinor: showtimePrices.priceMinor,
          currency: cinemas.currency,
          partnerId: cinemas.partnerId,
          commissionBps: partners.commissionBps,
        })
        .from(showtimeSeats)
        .innerJoin(seats, eq(seats.id, showtimeSeats.seatId))
        .innerJoin(showtimes, eq(showtimes.id, showtimeSeats.showtimeId))
        .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
        .innerJoin(partners, eq(partners.id, cinemas.partnerId))
        .innerJoin(
          showtimePrices,
          and(eq(showtimePrices.showtimeId, showtimes.id), eq(showtimePrices.seatType, seats.seatType)),
        )
        .where(eq(showtimeSeats.holdId, holdId));
      const [first] = held;
      if (!first) throw holdExpired();

      const amounts = withConvenienceFee(held.reduce((total, seat) => total + seat.priceMinor, 0));
      const [booking] = await tx
        .insert(bookings)
        .values({
          ...amounts,
          reference: newBookingReference(),
          userId,
          holdId,
          showtimeId: hold.showtimeId,
          partnerId: first.partnerId,
          seatCount: held.length,
          platformCommissionMinor: platformCommission(amounts.subtotalMinor, first.commissionBps),
          currency: first.currency,
        })
        .returning({ id: bookings.id });
      if (!booking) throw new Error('The booking was not created');
      await tx.insert(bookingSeats).values(
        held.map(({ seatId, seatType, rowLabel, number, priceMinor }) => ({
          bookingId: booking.id,
          seatId,
          seatType,
          priceMinor,
          seatLabel: `${rowLabel}${number}`,
        })),
      );
      return booking.id;
    });
  }

  async function findOrCreateOrder(booking: Booking, { createOrder }: PaymentProvider): Promise<string> {
    const ofBooking = and(eq(payments.bookingId, booking.id), eq(payments.kind, 'charge'));
    const [existing] = await db.select({ orderId: payments.providerRef }).from(payments).where(ofBooking);
    if (existing) return existing.orderId;

    const { totalMinor, currency, reference } = booking;
    const order = await createOrder({ amountMinor: totalMinor, currency, receipt: reference });
    return db.transaction(async (tx) => {
      await tx.select({ id: bookings.id }).from(bookings).where(eq(bookings.id, booking.id)).for('update');
      const [winner] = await tx.select({ orderId: payments.providerRef }).from(payments).where(ofBooking);
      if (winner) return winner.orderId;
      await tx.insert(payments).values({
        bookingId: booking.id,
        kind: 'charge',
        provider: 'razorpay',
        providerRef: order.id,
        amountMinor: totalMinor,
        currency,
      });
      return order.id;
    });
  }

  return {
    async start(userId, holdId) {
      if (!provider) throw new AppError(503, 'payments_not_set_up', 'Payments are not set up on this server');
      const booking = await readBooking(db, userId, await findOrCreateBooking(userId, holdId));
      if (!booking) throw new Error('The booking could not be read back');
      return { booking, payment: { keyId: provider.keyId, orderId: await findOrCreateOrder(booking, provider) } };
    },

    async checkPayment(userId, bookingId) {
      const booking = await readBooking(db, userId, bookingId);
      if (!booking || !settlement) return booking;
      if (booking.status !== 'pending_payment' && booking.status !== 'expired') return booking;
      await settlement.settle(bookingId);
      return readBooking(db, userId, bookingId);
    },

    list(userId) {
      return readBookings(db, userId);
    },

    async cancel(userId, bookingId) {
      const cancelled = await cancelConfirmedBooking(db, userId, bookingId);
      if (cancelled) {
        publish({
          showtimeId: cancelled.showtimeId,
          changes: cancelled.seatIds.map((seatId) => ({ seatId, availability: 'available' })),
        });
        try {
          await settlement?.refund(bookingId);
        } catch (error) {
          logger.error({ err: error, bookingId }, 'Refund failed, it will be tried again');
        }
      }
      return readBooking(db, userId, bookingId);
    },

    async handleEvent({ id, type, orderId, payload }) {
      await db
        .insert(paymentEvents)
        .values({ provider: 'razorpay', providerEventId: id, type, payload })
        .onConflictDoNothing({ target: paymentEvents.providerEventId });
      const [event] = await db
        .select({ processedAt: paymentEvents.processedAt })
        .from(paymentEvents)
        .where(eq(paymentEvents.providerEventId, id));
      if (event?.processedAt) return;

      if (orderId && settlement) {
        const [charge] = await db
          .select({ bookingId: payments.bookingId })
          .from(payments)
          .where(eq(payments.providerRef, orderId));
        if (charge) await settlement.settle(charge.bookingId);
      }
      await db
        .update(paymentEvents)
        .set({ processedAt: sql`now()` })
        .where(eq(paymentEvents.providerEventId, id));
    },

    async reconcile() {
      await settlement?.reconcile();
    },
  };
}
