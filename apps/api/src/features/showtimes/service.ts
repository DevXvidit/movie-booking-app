import type { CinemaShowtimes, CustomerCity, ShowtimeDetails } from '@movie-booking/shared';
import { and, asc, eq, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { cinemas, cities, movies, partners, screens, showtimePrices, showtimes } from '@/db/schema';
import { isBookable } from '@/features/showtimes/bookable';

export type ShowtimesService = {
  cities: () => Promise<CustomerCity[]>;
  dates: (movieId: string, citySlug: string) => Promise<string[]>;
  list: (movieId: string, citySlug: string, localDate: string) => Promise<CinemaShowtimes[]>;
  get: (id: string) => Promise<ShowtimeDetails | null>;
};

const localDay = sql<string>`to_char("showtimes"."starts_at" at time zone "cinemas"."time_zone", 'YYYY-MM-DD')`;

const seatsLeft = sql<number>`(
  select count(*)::int from showtime_seats ss
  where ss.showtime_id = "showtimes"."id" and ss.status = 'available'
)`;

const priceFromMinor = sql<number>`(
  select min(sp.price_minor) from showtime_prices sp
  where sp.showtime_id = "showtimes"."id"
)`;

const hasPrice = sql`exists (
  select 1 from showtime_prices sp where sp.showtime_id = "showtimes"."id"
)`;

const cinemaCount = sql<number>`(
  select count(*)::int from cinemas c join partners p on p.id = c.partner_id
  where c.city_id = "cities"."id" and c.status = 'active' and p.status = 'approved'
)`;

export function createShowtimesService(db: Database): ShowtimesService {
  return {
    async cities() {
      const rows = await db
        .select({ slug: cities.slug, name: cities.name, state: cities.state, cinemaCount })
        .from(cities)
        .orderBy(asc(cities.name));
      return rows.map((city) => ({ ...city, hasCinemas: city.cinemaCount > 0 }));
    },

    async dates(movieId, citySlug) {
      const rows = await db
        .selectDistinct({ date: localDay })
        .from(showtimes)
        .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
        .innerJoin(partners, eq(partners.id, cinemas.partnerId))
        .innerJoin(cities, eq(cities.id, cinemas.cityId))
        .where(and(eq(showtimes.movieId, movieId), eq(cities.slug, citySlug), isBookable, hasPrice))
        .orderBy(asc(localDay));
      return rows.map((row) => row.date);
    },

    async list(movieId, citySlug, localDate) {
      const rows = await db
        .select({
          cinema: {
            id: cinemas.id,
            name: cinemas.name,
            address: cinemas.address,
            timeZone: cinemas.timeZone,
            currency: cinemas.currency,
          },
          id: showtimes.id,
          startsAt: showtimes.startsAt,
          language: showtimes.language,
          format: showtimes.format,
          screenName: screens.name,
          seatsLeft,
          priceFromMinor,
        })
        .from(showtimes)
        .innerJoin(screens, eq(screens.id, showtimes.screenId))
        .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
        .innerJoin(partners, eq(partners.id, cinemas.partnerId))
        .innerJoin(cities, eq(cities.id, cinemas.cityId))
        .where(
          and(
            eq(showtimes.movieId, movieId),
            eq(cities.slug, citySlug),
            eq(localDay, localDate),
            isBookable,
            hasPrice,
          ),
        )
        .orderBy(asc(cinemas.name), asc(cinemas.id), asc(showtimes.startsAt), asc(screens.name));

      const byCinema = new Map<string, CinemaShowtimes>();
      for (const { cinema, startsAt, ...show } of rows) {
        const group = byCinema.get(cinema.id) ?? { ...cinema, showtimes: [] };
        group.showtimes.push({ ...show, startsAt: startsAt.toISOString() });
        byCinema.set(cinema.id, group);
      }
      return [...byCinema.values()];
    },

    async get(id) {
      const [show] = await db
        .select({
          id: showtimes.id,
          startsAt: showtimes.startsAt,
          endsAt: showtimes.endsAt,
          language: showtimes.language,
          format: showtimes.format,
          screenName: screens.name,
          seatsLeft,
          movie: {
            id: movies.id,
            title: movies.title,
            posterPath: movies.posterPath,
            certificate: movies.certificate,
          },
          cinema: {
            id: cinemas.id,
            name: cinemas.name,
            address: cinemas.address,
            timeZone: cinemas.timeZone,
            currency: cinemas.currency,
          },
        })
        .from(showtimes)
        .innerJoin(movies, eq(movies.id, showtimes.movieId))
        .innerJoin(screens, eq(screens.id, showtimes.screenId))
        .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
        .innerJoin(partners, eq(partners.id, cinemas.partnerId))
        .where(and(eq(showtimes.id, id), isBookable, hasPrice));
      if (!show) return null;

      const prices = await db
        .select({ seatType: showtimePrices.seatType, priceMinor: showtimePrices.priceMinor })
        .from(showtimePrices)
        .where(eq(showtimePrices.showtimeId, id))
        .orderBy(asc(showtimePrices.priceMinor));

      return { ...show, startsAt: show.startsAt.toISOString(), endsAt: show.endsAt.toISOString(), prices };
    },
  };
}
