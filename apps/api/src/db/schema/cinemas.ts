import { sql } from 'drizzle-orm';
import {
  boolean,
  char,
  check,
  doublePrecision,
  index,
  pgTable,
  smallint,
  text,
  unique,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

import { createdAt, id, updatedAt } from './columns';
import { cinemaStatusEnum, seatTypeEnum, showtimeFormatEnum } from './enums';
import { partners } from './partners';

export const cities = pgTable('cities', {
  id: id(),
  name: text().notNull(),
  state: text().notNull(),
  countryCode: char({ length: 2 }).notNull(),
  slug: text().notNull().unique(),
  createdAt: createdAt(),
});

export const cinemas = pgTable(
  'cinemas',
  {
    id: id(),
    partnerId: uuid()
      .notNull()
      .references(() => partners.id),
    cityId: uuid()
      .notNull()
      .references(() => cities.id),
    name: text().notNull(),
    address: text().notNull(),
    latitude: doublePrecision(),
    longitude: doublePrecision(),
    timeZone: text().notNull(),
    currency: char({ length: 3 }).notNull(),
    status: cinemaStatusEnum().notNull().default('active'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('cinemas_city').on(t.cityId), index('cinemas_partner').on(t.partnerId)],
);

export const screens = pgTable(
  'screens',
  {
    id: id(),
    cinemaId: uuid()
      .notNull()
      .references(() => cinemas.id),
    name: text().notNull(),
    gridRows: smallint().notNull(),
    gridCols: smallint().notNull(),
    formats: showtimeFormatEnum().array().notNull(),
    isActive: boolean().notNull().default(true),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [
    uniqueIndex('screens_open_name').on(t.cinemaId, t.name).where(sql`${t.isActive}`),
    unique('screens_id_cinema').on(t.id, t.cinemaId),
    check('screens_grid_positive', sql`${t.gridRows} > 0 and ${t.gridCols} > 0`),
    check('screens_has_format', sql`cardinality(${t.formats}) > 0`),
  ],
);

export const seats = pgTable(
  'seats',
  {
    id: id(),
    screenId: uuid()
      .notNull()
      .references(() => screens.id),
    rowLabel: text().notNull(),
    number: smallint().notNull(),
    gridRow: smallint().notNull(),
    gridCol: smallint().notNull(),
    seatType: seatTypeEnum().notNull(),
    isAccessible: boolean().notNull().default(false),
    isActive: boolean().notNull().default(true),
    createdAt: createdAt(),
  },
  (t) => [
    unique('seats_screen_label').on(t.screenId, t.rowLabel, t.number),
    unique('seats_screen_position').on(t.screenId, t.gridRow, t.gridCol),
  ],
);
