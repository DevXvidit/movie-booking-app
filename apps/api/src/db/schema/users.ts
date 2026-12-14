import { boolean, pgTable, text, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id, instant, updatedAt } from './columns';
import { devicePlatformEnum, platformRoleEnum } from './enums';

export const users = pgTable('users', {
  id: id(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  phone: text(),
  platformRole: platformRoleEnum().notNull().default('customer'),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const pushTokens = pgTable('push_tokens', {
  id: id(),
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  token: text().notNull().unique(),
  platform: devicePlatformEnum().notNull(),
  lastSeenAt: instant().notNull().defaultNow(),
  createdAt: createdAt(),
});
