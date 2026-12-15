import { and, eq, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { bookings, seatHolds, showtimes, showtimeSeats, tickets } from '@/db/schema';
import { cancelDeadline } from '@/features/bookings/read';
import { lockSeats } from '@/features/seats/lock';
import { AppError } from '@/lib/app-error';

type CancelledSeats = { showtimeId: string; seatIds: string[] };

export function cancelConfirmedBooking(
  db: Database,
  userId: string,
  bookingId: string,
): Promise<CancelledSeats | null> {
  return db.transaction(async (tx) => {
    const mine = and(eq(bookings.id, bookingId), eq(bookings.userId, userId));
    const [found] = await tx.select({ holdId: bookings.holdId }).from(bookings).where(mine);
    if (!found) throw new AppError(404, 'booking_not_found', 'This booking does not exist');

    await tx.select({ id: seatHolds.id }).from(seatHolds).where(eq(seatHolds.id, found.holdId)).for('update');
    const [booking] = await tx
      .select({ status: bookings.status, showtimeId: bookings.showtimeId, startsAt: showtimes.startsAt })
      .from(bookings)
      .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
      .where(mine)
      .for('update', { of: bookings });
    if (booking?.status === 'cancelled' || booking?.status === 'refunded') return null;
    if (booking?.status !== 'confirmed') {
      throw new AppError(409, 'not_cancellable', 'This booking cannot be cancelled');
    }

    const [ticket] = await tx
      .select({ checkedInAt: tickets.checkedInAt })
      .from(tickets)
      .where(eq(tickets.bookingId, bookingId))
      .for('update');
    if (ticket?.checkedInAt) throw new AppError(409, 'ticket_used', 'This ticket was already used');
    if (cancelDeadline(booking.startsAt) <= new Date()) {
      throw new AppError(409, 'too_late_to_cancel', 'It is too late to cancel this booking');
    }

    await lockSeats(tx, eq(showtimeSeats.bookingId, bookingId));
    const freed = await tx
      .update(showtimeSeats)
      .set({ status: 'available', bookingId: null })
      .where(eq(showtimeSeats.bookingId, bookingId))
      .returning({ seatId: showtimeSeats.seatId });
    await tx.update(bookings).set({ status: 'cancelled', cancelledAt: sql`now()` }).where(eq(bookings.id, bookingId));
    return { showtimeId: booking.showtimeId, seatIds: freed.map(({ seatId }) => seatId) };
  });
}
