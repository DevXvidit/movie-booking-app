import { CHECK_IN_OPENS_HOURS, type CheckInResult, type CurrentUser } from '@movie-booking/shared';
import { and, asc, eq, inArray, isNull, or, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { bookings, bookingSeats, cinemas, movies, screens, seats, showtimes, tickets } from '@/db/schema';
import { AppError } from '@/lib/app-error';

export type CheckInService = {
  checkIn: (user: CurrentUser, code: string) => Promise<CheckInResult>;
};

type Timing = { startsAt: Date; endsAt: Date };

export function checkInTiming({ startsAt, endsAt }: Timing, now: Date): 'open' | 'too_early' | 'show_over' {
  if (now >= endsAt) return 'show_over';
  return startsAt.getTime() - now.getTime() > CHECK_IN_OPENS_HOURS * 60 * 60 * 1000 ? 'too_early' : 'open';
}

export function createCheckInService(db: Database): CheckInService {
  return {
    async checkIn(user, code) {
      const partnerIds = user.memberships
        .filter(({ partnerStatus }) => partnerStatus === 'approved' || partnerStatus === 'suspended')
        .map(({ partnerId }) => partnerId);
      const unknown = () => new AppError(404, 'ticket_not_found', 'This ticket is not for your cinemas');
      if (partnerIds.length === 0) throw unknown();

      const [found] = await db
        .select({
          bookingId: bookings.id,
          reference: bookings.reference,
          movieTitle: movies.title,
          cinemaName: cinemas.name,
          screenName: screens.name,
          startsAt: showtimes.startsAt,
          endsAt: showtimes.endsAt,
          timeZone: cinemas.timeZone,
        })
        .from(tickets)
        .innerJoin(bookings, eq(bookings.id, tickets.bookingId))
        .innerJoin(showtimes, eq(showtimes.id, bookings.showtimeId))
        .innerJoin(movies, eq(movies.id, showtimes.movieId))
        .innerJoin(screens, eq(screens.id, showtimes.screenId))
        .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
        .where(
          and(
            inArray(bookings.partnerId, partnerIds),
            or(eq(tickets.code, code), eq(bookings.reference, code.toUpperCase())),
          ),
        );
      if (!found) throw unknown();

      const { bookingId, endsAt, ...show } = found;
      const seatRows = await db
        .select({ label: bookingSeats.seatLabel })
        .from(bookingSeats)
        .innerJoin(seats, eq(seats.id, bookingSeats.seatId))
        .where(eq(bookingSeats.bookingId, bookingId))
        .orderBy(asc(seats.gridRow), asc(seats.gridCol));

      const outcome = await db.transaction(async (tx) => {
        const [booking] = await tx
          .select({ status: bookings.status })
          .from(bookings)
          .where(eq(bookings.id, bookingId))
          .for('update');
        const [ticket] = await tx
          .select({ checkedInAt: tickets.checkedInAt })
          .from(tickets)
          .where(eq(tickets.bookingId, bookingId))
          .for('update');
        if (booking?.status !== 'confirmed') return { result: 'cancelled' as const, checkedInAt: null };
        if (ticket?.checkedInAt) return { result: 'already_used' as const, checkedInAt: ticket.checkedInAt };
        const timing = checkInTiming({ startsAt: show.startsAt, endsAt }, new Date());
        if (timing !== 'open') return { result: timing, checkedInAt: null };

        const [used] = await tx
          .update(tickets)
          .set({ checkedInAt: sql`now()`, checkedInBy: user.id })
          .where(and(eq(tickets.bookingId, bookingId), isNull(tickets.checkedInAt)))
          .returning({ checkedInAt: tickets.checkedInAt });
        return { result: 'valid' as const, checkedInAt: used?.checkedInAt ?? null };
      });

      return {
        ...show,
        result: outcome.result,
        startsAt: show.startsAt.toISOString(),
        seats: seatRows.map(({ label }) => label),
        checkedInAt: outcome.checkedInAt?.toISOString() ?? null,
      };
    },
  };
}
