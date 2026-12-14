import { sql } from 'drizzle-orm';
import {
  check,
  foreignKey,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { bookings } from './bookings';
import { screens, seats } from './cinemas';
import { createdAt, id, instant, updatedAt } from './columns';
import {
  seatHoldStatusEnum,
  seatTypeEnum,
  showtimeFormatEnum,
  showtimeSeatStatusEnum,
  showtimeStatusEnum,
} from './enums';
import { movies } from './movies';
import { users } from './users';

export const showtimes = pgTable(
  'showtimes',
  {
    id: id(),
    movieId: uuid()
      .notNull()
      .references(() => movies.id),
    screenId: uuid().notNull(),
    cinemaId: uuid().notNull(),
    startsAt: instant().notNull(),
    endsAt: instant().notNull(),
    language: text().notNull(),
    format: showtimeFormatEnum().notNull(),
    status: showtimeStatusEnum().notNull().default('scheduled'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    foreignKey({
      name: 'showtimes_screen_cinema_fk',
      columns: [t.screenId, t.cinemaId],
      foreignColumns: [screens.id, screens.cinemaId],
    }),
    check('showtimes_ends_after_start', sql`${t.endsAt} > ${t.startsAt}`),
    index('showtimes_cinema_start').on(t.cinemaId, t.startsAt),
    index('showtimes_movie_start').on(t.movieId, t.startsAt),
  ],
);

export const showtimePrices = pgTable(
  'showtime_prices',
  {
    showtimeId: uuid()
      .notNull()
      .references(() => showtimes.id, { onDelete: 'cascade' }),
    seatType: seatTypeEnum().notNull(),
    priceMinor: integer().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.showtimeId, t.seatType] }),
    check('showtime_prices_positive', sql`${t.priceMinor} > 0`),
  ],
);

export const seatHolds = pgTable(
  'seat_holds',
  {
    id: id(),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    showtimeId: uuid()
      .notNull()
      .references(() => showtimes.id),
    status: seatHoldStatusEnum().notNull().default('active'),
    expiresAt: instant().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('seat_holds_one_active')
      .on(t.userId, t.showtimeId)
      .where(sql`${t.status} = 'active'`),
    index('seat_holds_active_expiry')
      .on(t.expiresAt)
      .where(sql`${t.status} = 'active'`),
  ],
);

export const showtimeSeats = pgTable(
  'showtime_seats',
  {
    showtimeId: uuid()
      .notNull()
      .references(() => showtimes.id),
    seatId: uuid()
      .notNull()
      .references(() => seats.id),
    status: showtimeSeatStatusEnum().notNull().default('available'),
    holdId: uuid().references(() => seatHolds.id),
    bookingId: uuid().references(() => bookings.id),
    updatedAt: updatedAt(),
  },
  (t) => [
    primaryKey({ columns: [t.showtimeId, t.seatId] }),
    check('showtime_seats_held_has_hold', sql`(${t.status} = 'held') = (${t.holdId} is not null)`),
    check(
      'showtime_seats_booked_has_booking',
      sql`(${t.status} = 'booked') = (${t.bookingId} is not null)`,
    ),
    index('showtime_seats_hold').on(t.holdId),
    index('showtime_seats_booking').on(t.bookingId),
  ],
);
