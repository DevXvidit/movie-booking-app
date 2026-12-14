import { sql } from 'drizzle-orm';
import {
  char,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  smallint,
  text,
  uuid,
} from 'drizzle-orm/pg-core';

import { seats } from './cinemas';
import { createdAt, id, instant, updatedAt } from './columns';
import {
  bookingStatusEnum,
  paymentKindEnum,
  paymentProviderEnum,
  paymentStatusEnum,
  seatTypeEnum,
} from './enums';
import { partners } from './partners';
import { seatHolds, showtimes } from './showtimes';
import { users } from './users';

export const bookings = pgTable(
  'bookings',
  {
    id: id(),
    reference: text().notNull().unique(),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    showtimeId: uuid()
      .notNull()
      .references(() => showtimes.id),
    partnerId: uuid()
      .notNull()
      .references(() => partners.id),
    holdId: uuid()
      .notNull()
      .unique()
      .references(() => seatHolds.id),
    status: bookingStatusEnum().notNull().default('pending_payment'),
    seatCount: smallint().notNull(),
    subtotalMinor: integer().notNull(),
    convenienceFeeMinor: integer().notNull(),
    totalMinor: integer().notNull(),
    platformCommissionMinor: integer().notNull(),
    currency: char({ length: 3 }).notNull(),
    confirmedAt: instant(),
    cancelledAt: instant(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('bookings_seat_count', sql`${t.seatCount} between 1 and 10`),
    check(
      'bookings_amounts',
      sql`${t.subtotalMinor} >= 0 and ${t.convenienceFeeMinor} >= 0 and ${t.platformCommissionMinor} >= 0 and ${t.totalMinor} = ${t.subtotalMinor} + ${t.convenienceFeeMinor}`,
    ),
    index('bookings_user_created').on(t.userId, t.createdAt.desc()),
    index('bookings_showtime').on(t.showtimeId),
    index('bookings_partner_created').on(t.partnerId, t.createdAt),
  ],
);

export const bookingSeats = pgTable(
  'booking_seats',
  {
    bookingId: uuid()
      .notNull()
      .references(() => bookings.id),
    seatId: uuid()
      .notNull()
      .references(() => seats.id),
    seatType: seatTypeEnum().notNull(),
    seatLabel: text().notNull(),
    priceMinor: integer().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.bookingId, t.seatId] }),
    check('booking_seats_price', sql`${t.priceMinor} >= 0`),
  ],
);

export const tickets = pgTable('tickets', {
  id: id(),
  bookingId: uuid()
    .notNull()
    .unique()
    .references(() => bookings.id),
  code: text().notNull().unique(),
  checkedInAt: instant(),
  checkedInBy: uuid().references(() => users.id),
  createdAt: createdAt(),
});

export const payments = pgTable(
  'payments',
  {
    id: id(),
    bookingId: uuid()
      .notNull()
      .references(() => bookings.id),
    kind: paymentKindEnum().notNull(),
    provider: paymentProviderEnum().notNull(),
    providerRef: text().notNull().unique(),
    amountMinor: integer().notNull(),
    currency: char({ length: 3 }).notNull(),
    status: paymentStatusEnum().notNull().default('pending'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    check('payments_amount', sql`${t.amountMinor} > 0`),
    index('payments_booking').on(t.bookingId),
  ],
);

export const paymentEvents = pgTable('payment_events', {
  id: id(),
  provider: paymentProviderEnum().notNull(),
  providerEventId: text().notNull().unique(),
  type: text().notNull(),
  payload: jsonb().notNull(),
  processedAt: instant(),
  createdAt: createdAt(),
});
