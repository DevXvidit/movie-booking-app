import {
  MAX_SHOW_DAYS_AHEAD,
  type CinemaDay,
  type Created,
  type CurrentUser,
  type ScreenInput,
  type ShowInput,
} from '@movie-booking/shared';
import { and, asc, eq, gte, lt, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cinemas, movies, screens, seats, showtimePrices, showtimes } from '@/db/schema';
import { requireApprovedMember, requireMember } from '@/features/partners/access';
import { buildSeatsFromTemplate } from '@/features/screens/layout';
import { AppError } from '@/lib/app-error';
import { isDuplicateError, isOverlapError } from '@/lib/postgres-errors';
import { addLocalDays, localDateToday, localDayRange, localToUtc } from '@/lib/time';

export type VenuesService = {
  addScreen: (user: CurrentUser, cinemaId: string, input: ScreenInput) => Promise<Created>;
  day: (user: CurrentUser, cinemaId: string, date?: string) => Promise<CinemaDay>;
  addShow: (user: CurrentUser, cinemaId: string, input: ShowInput) => Promise<Created>;
};

const CLEANING_MINUTES = 20;
const FALLBACK_RUNTIME = 150;

const seatCount = (status?: 'booked') => sql<number>`(
  select count(*)::int from showtime_seats ss
  where ss.showtime_id = "showtimes"."id" ${status ? sql`and ss.status = ${status}` : sql``}
)`;

const salesMinor = sql<number>`(
  select coalesce(sum(b.subtotal_minor), 0)::int from bookings b
  where b.showtime_id = "showtimes"."id" and b.status = 'confirmed'
)`;

const commissionMinor = sql<number>`(
  select coalesce(sum(b.platform_commission_minor), 0)::int from bookings b
  where b.showtime_id = "showtimes"."id" and b.status = 'confirmed'
)`;

export function createVenuesService(db: Database): VenuesService {
  async function findCinema(cinemaId: string) {
    const [cinema] = await db
      .select({
        partnerId: cinemas.partnerId,
        status: cinemas.status,
        timeZone: cinemas.timeZone,
        currency: cinemas.currency,
      })
      .from(cinemas)
      .where(eq(cinemas.id, cinemaId));
    if (!cinema) throw new AppError(403, 'not_allowed', 'You do not have access to this');
    return cinema;
  }

  async function cinemaToChange(user: CurrentUser, cinemaId: string) {
    const cinema = await findCinema(cinemaId);
    requireApprovedMember(user, cinema.partnerId, ['owner', 'manager']);
    if (cinema.status !== 'active') throw new AppError(409, 'cinema_not_active', 'This cinema is not approved yet');
    return cinema;
  }

  return {
    async addScreen(user, cinemaId, { name, formats, layout }) {
      await cinemaToChange(user, cinemaId);
      const { gridRows, gridCols, seats: layoutSeats } = buildSeatsFromTemplate(layout);
      try {
        return await db.transaction(async (tx) => {
          const [screen] = await tx
            .insert(screens)
            .values({ cinemaId, name, gridRows, gridCols, formats: [...new Set(formats)] })
            .returning({ id: screens.id });
          if (!screen) throw new Error('The screen was not created');
          await tx.insert(seats).values(layoutSeats.map((seat) => ({ ...seat, screenId: screen.id })));
          return screen;
        });
      } catch (error) {
        if (isDuplicateError(error)) {
          throw new AppError(409, 'screen_name_taken', 'This cinema already has a screen with that name');
        }
        throw error;
      }
    },

    async day(user, cinemaId, date) {
      const { partnerId, timeZone, currency } = await findCinema(cinemaId);
      requireMember(user, partnerId, ['owner', 'manager']);
      const today = localDateToday(timeZone);
      const day = date ?? today;
      const { start, end } = localDayRange(day, timeZone);

      const shows = await db
        .select({
          id: showtimes.id,
          movieTitle: movies.title,
          screenName: screens.name,
          startsAt: showtimes.startsAt,
          endsAt: showtimes.endsAt,
          language: showtimes.language,
          format: showtimes.format,
          seatsTotal: seatCount(),
          seatsSold: seatCount('booked'),
          salesMinor,
          commissionMinor,
        })
        .from(showtimes)
        .innerJoin(movies, eq(movies.id, showtimes.movieId))
        .innerJoin(screens, eq(screens.id, showtimes.screenId))
        .where(
          and(
            eq(showtimes.cinemaId, cinemaId),
            eq(showtimes.status, 'scheduled'),
            gte(showtimes.startsAt, start),
            lt(showtimes.startsAt, end),
          ),
        )
        .orderBy(asc(showtimes.startsAt), asc(screens.name));

      return {
        date: day,
        today,
        timeZone,
        currency,
        shows: shows.map((show) => ({
          ...show,
          startsAt: show.startsAt.toISOString(),
          endsAt: show.endsAt.toISOString(),
        })),
      };
    },

    async addShow(user, cinemaId, { movieId, screenId, date, time, language, format, prices }) {
      const { timeZone } = await cinemaToChange(user, cinemaId);
      const startsAt = localToUtc(date, time, timeZone);
      if (startsAt <= new Date()) throw new AppError(400, 'show_in_past', 'Pick a time that has not passed');
      if (date > addLocalDays(localDateToday(timeZone), MAX_SHOW_DAYS_AHEAD)) {
        throw new AppError(400, 'show_too_far', `Shows can be added up to ${MAX_SHOW_DAYS_AHEAD} days ahead`);
      }

      const [screen] = await db
        .select({ formats: screens.formats })
        .from(screens)
        .where(and(eq(screens.id, screenId), eq(screens.cinemaId, cinemaId), eq(screens.isActive, true)));
      if (!screen) throw new AppError(400, 'unknown_screen', 'Pick a screen of this cinema');
      if (!screen.formats.includes(format)) {
        throw new AppError(400, 'format_not_supported', 'This screen cannot play that format');
      }
      const [movie] = await db
        .select({ runtimeMinutes: movies.runtimeMinutes })
        .from(movies)
        .where(eq(movies.id, movieId));
      if (!movie) throw new AppError(400, 'unknown_movie', 'Pick a movie from the list');

      const types = await db
        .selectDistinct({ seatType: seats.seatType })
        .from(seats)
        .where(eq(seats.screenId, screenId));
      const priceRows = types.map(({ seatType }) => {
        const priceMinor = prices[seatType];
        if (!priceMinor) throw new AppError(400, 'price_missing', `Set a price for ${seatType} seats`);
        return { seatType, priceMinor };
      });

      const minutes = (movie.runtimeMinutes ?? FALLBACK_RUNTIME) + CLEANING_MINUTES;
      const endsAt = new Date(startsAt.getTime() + minutes * 60_000);
      try {
        return await db.transaction(async (tx) => {
          const [show] = await tx
            .insert(showtimes)
            .values({ movieId, screenId, cinemaId, startsAt, endsAt, language, format })
            .returning({ id: showtimes.id });
          if (!show) throw new Error('The show was not created');
          await tx.insert(showtimePrices).values(priceRows.map((price) => ({ ...price, showtimeId: show.id })));
          await tx.execute(sql`
            insert into showtime_seats (showtime_id, seat_id)
            select ${show.id}::uuid, s.id from seats s where s.screen_id = ${screenId}::uuid
          `);
          return show;
        });
      } catch (error) {
        if (isOverlapError(error)) {
          throw new AppError(409, 'screen_busy', 'Another show is playing on this screen at that time');
        }
        throw error;
      }
    },
  };
}
