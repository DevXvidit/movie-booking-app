import type { Booking } from '@movie-booking/shared';
import { and, asc, eq } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { bookings, bookingSeats, cinemas, movies, screens, seats, showtimes } from '@/db/schema';

export async function readBooking(db: Database, userId: string, bookingId: string): Promise<Booking | null> {
  const [row] = await db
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
        language: showtimes.language,
        format: showtimes.format,
        screenName: screens.name,
      },
    })
    .from(bookings)
    .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
    .innerJoin(movies, eq(movies.id, showtimes.movieId))
    .innerJoin(screens, eq(screens.id, showtimes.screenId))
    .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
    .where(and(eq(bookings.id, bookingId), eq(bookings.userId, userId)));
  if (!row) return null;

  const bought = await db
    .select({ label: bookingSeats.seatLabel, seatType: bookingSeats.seatType, priceMinor: bookingSeats.priceMinor })
    .from(bookingSeats)
    .innerJoin(seats, eq(seats.id, bookingSeats.seatId))
    .where(eq(bookingSeats.bookingId, bookingId))
    .orderBy(asc(seats.gridRow), asc(seats.gridCol));

  return {
    ...row,
    createdAt: row.createdAt.toISOString(),
    showtime: { ...row.showtime, startsAt: row.showtime.startsAt.toISOString() },
    seats: bought,
  };
}
