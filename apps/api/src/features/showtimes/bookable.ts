import { and, eq, gt, sql } from 'drizzle-orm';

import { cinemas, partners, showtimes } from '@/db/schema';

export const isListedCinema = and(eq(cinemas.status, 'active'), eq(partners.status, 'approved'));

export const isBookable = and(
  eq(showtimes.status, 'scheduled'),
  gt(showtimes.startsAt, sql`now()`),
  isListedCinema,
);
