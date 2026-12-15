import { CANCEL_CUTOFF_HOURS, type Booking, type BookingList } from '@movie-booking/shared';
import { and, asc, desc, eq, inArray, type SQL } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { bookings, bookingSeats, cinemas, movies, screens, seats, showtimes, tickets } from '@/db/schema';

const LIST_LIMIT = 100;
const HOUR_MS = 60 * 60 * 1000;

export function cancelDeadline(startsAt: Date): Date {
  return new Date(startsAt.getTime() - CANCEL_CUTOFF_HOURS * HOUR_MS);
}

async function selectBookings(db: Database, where: SQL | undefined): Promise<Booking[]> {
  const rows = await db
    .select({
      id: bookings.id,
      reference: bookings.reference,
      status: bookings.status,
      subtotalMinor: bookings.subtotalMinor,
      convenienceFeeMinor: bookings.convenienceFeeMinor,
      totalMinor: bookings.totalMinor,
      currency: bookings.currency,
      createdAt: bookings.createdAt,
      movie: { title: movies.title, posterPath: movies.posterPath, certificate: movies.certificate },
      cinema: { name: cinemas.name, address: cinemas.address, timeZone: cinemas.timeZone },
      showtime: {
        id: showtimes.id,
        startsAt: showtimes.startsAt,
        endsAt: showtimes.endsAt,
        language: showtimes.language,
        format: showtimes.format,
        screenName: screens.name,
      },
      ticketCode: tickets.code,
      checkedInAt: tickets.checkedInAt,
    })
    .from(bookings)
    .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
    .innerJoin(movies, eq(movies.id, showtimes.movieId))
    .innerJoin(screens, eq(screens.id, showtimes.screenId))
    .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
    .leftJoin(tickets, eq(tickets.bookingId, bookings.id))
    .where(where)
    .orderBy(desc(showtimes.startsAt), desc(bookings.createdAt))
    .limit(LIST_LIMIT);
  if (rows.length === 0) return [];

  const bought = await db
    .select({
      bookingId: bookingSeats.bookingId,
      label: bookingSeats.seatLabel,
      seatType: bookingSeats.seatType,
      priceMinor: bookingSeats.priceMinor,
    })
    .from(bookingSeats)
    .innerJoin(seats, eq(seats.id, bookingSeats.seatId))
    .where(
      inArray(
        bookingSeats.bookingId,
        rows.map(({ id }) => id),
      ),
    )
    .orderBy(asc(seats.gridRow), asc(seats.gridCol));

  return rows.map(({ ticketCode, checkedInAt, createdAt, showtime, ...row }) => {
    const deadline = cancelDeadline(showtime.startsAt);
    const isConfirmed = row.status === 'confirmed';
    return {
      ...row,
      createdAt: createdAt.toISOString(),
      showtime: {
        ...showtime,
        startsAt: showtime.startsAt.toISOString(),
        endsAt: showtime.endsAt.toISOString(),
      },
      seats: bought
        .filter(({ bookingId }) => bookingId === row.id)
        .map(({ label, seatType, priceMinor }) => ({ label, seatType, priceMinor })),
      ticket:
        isConfirmed && ticketCode ? { code: ticketCode, checkedInAt: checkedInAt?.toISOString() ?? null } : null,
      cancellableUntil: isConfirmed && !checkedInAt && deadline > new Date() ? deadline.toISOString() : null,
    };
  });
}

export async function readBooking(db: Database, userId: string, bookingId: string): Promise<Booking | null> {
  const [booking] = await selectBookings(db, and(eq(bookings.id, bookingId), eq(bookings.userId, userId)));
  return booking ?? null;
}

export async function readBookings(db: Database, userId: string): Promise<BookingList> {
  const all = await selectBookings(
    db,
    and(eq(bookings.userId, userId), inArray(bookings.status, ['confirmed', 'cancelled', 'refunded'])),
  );
  const now = new Date().toISOString();
  const isUpcoming = (booking: Booking) => booking.status === 'confirmed' && booking.showtime.endsAt > now;
  return { upcoming: all.filter(isUpcoming).reverse(), past: all.filter((booking) => !isUpcoming(booking)) };
}
