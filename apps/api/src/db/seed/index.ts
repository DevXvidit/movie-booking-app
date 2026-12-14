import { getTableName, is, sql } from 'drizzle-orm';
import { PgTable } from 'drizzle-orm/pg-core';

import { env } from '@/config/env';
import { closeDatabase, db } from '@/db/client';
import * as schema from '@/db/schema';
import { seedMoviesAndShowtimes } from '@/db/seed/showtimes';
import { seedVenues } from '@/db/seed/venues';
import { logger } from '@/lib/logger';

const keptTables = new Set(['movies', 'genres', 'movie_genres']);

const tableNames = Object.values(schema).flatMap((value) =>
  is(value, PgTable) && !keptTables.has(getTableName(value)) ? [`"${getTableName(value)}"`] : [],
);

async function seed() {
  if (env.NODE_ENV === 'production') throw new Error('Refusing to seed a production database');

  return db.transaction(async (tx) => {
    await tx.execute(sql.raw(`truncate table ${tableNames.join(', ')} cascade`));
    const venues = await seedVenues(tx);
    const shows = await seedMoviesAndShowtimes(tx, venues.screens);
    return {
      users: venues.userCount,
      partners: venues.partnerCount,
      screens: venues.screens.length,
      ...shows,
    };
  });
}

try {
  const counts = await seed();
  logger.info(counts, 'Seed data loaded');
} catch (error) {
  logger.error({ err: error }, 'Seeding failed');
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
