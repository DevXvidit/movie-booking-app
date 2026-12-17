import {
  MAX_SHOW_DAYS_AHEAD,
  type CinemaDay,
  type Created,
  type CurrentUser,
  type ScreenDetails,
  type ScreenInput,
  type ScreenUpdate,
  type ShowInput,
} from '@movie-booking/shared';
import { and, asc, eq, gte, lt, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { movies, screens, seats, showtimePrices, showtimes } from '@/db/schema';
import { cinemaToChange, cinemaToRead } from '@/features/venues/cinema-access';
import { createScreen, readScreen, retireScreen, saveScreen } from '@/features/venues/screens';
import { cancelShows, isRunningOrAhead, lockScreen } from '@/features/venues/shows';
import { AppError } from '@/lib/app-error';
import { isOverlapError } from '@/lib/postgres-errors';
import { addLocalDays, localDateToday, localDayRange, localToUtc } from '@/lib/time';

export type VenuesService = {
  screen: (user: CurrentUser, cinemaId: string, screenId: string) => Promise<ScreenDetails>;
  addScreen: (user: CurrentUser, cinemaId: string, input: ScreenInput) => Promise<Created>;
  updateScreen: (user: CurrentUser, cinemaId: string, screenId: string, input: ScreenUpdate) => Promise<void>;
  removeScreen: (user: CurrentUser, cinemaId: string, screenId: string) => Promise<void>;
  day: (user: CurrentUser, cinemaId: string, date?: string) => Promise<CinemaDay>;
  addShow: (user: CurrentUser, cinemaId: string, input: ShowInput) => Promise<Created>;
  removeShow: (user: CurrentUser, cinemaId: string, showtimeId: string) => Promise<void>;
};

const CLEANING_MINUTES = 20;
const FALLBACK_RUNTIME = 150;

const seatCount = (status?: 'booked') => sql<number>`(
  select count(*)::int from showtime_seats ss
  where ss.showtime_id = "showtimes"."id" ${status ? sql`and ss.status = ${status}` : sql``}
)`;

const canRemove = sql<boolean>`(
  "showtimes"."ends_at" > now() and not exists (
    select 1 from showtime_seats ss
    where ss.showtime_id = "showtimes"."id" and ss.status = 'booked'
  )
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
  return {
    async screen(user, cinemaId, screenId) {
      await cinemaToRead(db, user, cinemaId);
      return readScreen(db, cinemaId, screenId);
    },

    async addScreen(user, cinemaId, input) {
      await cinemaToChange(db, user, cinemaId);
      return createScreen(db, cinemaId, input);
    },

    async updateScreen(user, cinemaId, screenId, input) {
      await cinemaToChange(db, user, cinemaId);
      await saveScreen(db, cinemaId, screenId, input);
    },

    async removeScreen(user, cinemaId, screenId) {
      await cinemaToChange(db, user, cinemaId);
      await retireScreen(db, cinemaId, screenId);
    },

    async day(user, cinemaId, date) {
      const { timeZone, currency } = await cinemaToRead(db, user, cinemaId);
      const today = localDateToday(timeZone);
      const day = date ?? today;
      const { start, end } = localDayRange(day, timeZone);

      const shows = await db
        .select({
          id: showtimes.id,
          movieTitle: movies.title,
          screenId: showtimes.screenId,
          screenName: screens.name,
          startsAt: showtimes.startsAt,
          endsAt: showtimes.endsAt,
          language: showtimes.language,
          format: showtimes.format,
          canRemove,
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
      const { timeZone } = await cinemaToChange(db, user, cinemaId);
      const startsAt = localToUtc(date, time, timeZone);
      if (startsAt <= new Date()) throw new AppError(400, 'show_in_past', 'Pick a time that has not passed');
      if (date > addLocalDays(localDateToday(timeZone), MAX_SHOW_DAYS_AHEAD)) {
        throw new AppError(400, 'show_too_far', `Shows can be added up to ${MAX_SHOW_DAYS_AHEAD} days ahead`);
      }

      const [movie] = await db
        .select({ runtimeMinutes: movies.runtimeMinutes })
        .from(movies)
        .where(eq(movies.id, movieId));
      if (!movie) throw new AppError(400, 'unknown_movie', 'Pick a movie from the list');

      const minutes = (movie.runtimeMinutes ?? FALLBACK_RUNTIME) + CLEANING_MINUTES;
      const endsAt = new Date(startsAt.getTime() + minutes * 60_000);
      try {
        return await db.transaction(async (tx) => {
          const screen = await lockScreen(tx, cinemaId, screenId);
          if (!screen.formats.includes(format)) {
            throw new AppError(400, 'format_not_supported', 'This screen cannot play that format');
          }
          const types = await tx
            .selectDistinct({ seatType: seats.seatType })
            .from(seats)
            .where(eq(seats.screenId, screenId));
          const priceRows = types.map(({ seatType }) => {
            const priceMinor = prices[seatType];
            if (!priceMinor) throw new AppError(400, 'price_missing', `Set a price for ${seatType} seats`);
            return { seatType, priceMinor };
          });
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

    async removeShow(user, cinemaId, showtimeId) {
      await cinemaToChange(db, user, cinemaId);
      await db.transaction(async (tx) => {
        const [show] = await tx
          .select({ id: showtimes.id })
          .from(showtimes)
          .where(and(eq(showtimes.id, showtimeId), eq(showtimes.cinemaId, cinemaId), isRunningOrAhead));
        if (!show) throw new AppError(404, 'show_not_found', 'This show is over or was already removed');
        await cancelShows(tx, [show.id], () => new AppError(409, 'show_has_tickets', 'Tickets are sold for this show'));
      });
    },
  };
}
