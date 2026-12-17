import { sql } from 'drizzle-orm';
import { check, integer, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id, instant, updatedAt } from './columns';
import { partnerRoleEnum, partnerStatusEnum } from './enums';
import { users } from './users';

export const partners = pgTable(
  'partners',
  {
    id: id(),
    legalName: text().notNull(),
    displayName: text().notNull(),
    contactEmail: text().notNull(),
    contactPhone: text().notNull(),
    taxId: text(),
    status: partnerStatusEnum().notNull().default('approved'),
    reviewedBy: uuid().references(() => users.id),
    reviewedAt: instant(),
    reviewNote: text(),
    commissionBps: integer().notNull().default(1000),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [check('partners_commission_range', sql`${t.commissionBps} between 0 and 10000`)],
);

export const partnerMembers = pgTable(
  'partner_members',
  {
    id: id(),
    partnerId: uuid()
      .notNull()
      .references(() => partners.id),
    userId: uuid()
      .notNull()
      .references(() => users.id),
    role: partnerRoleEnum().notNull(),
    createdAt: createdAt(),
  },
  (t) => [unique('partner_members_partner_user').on(t.partnerId, t.userId)],
);
