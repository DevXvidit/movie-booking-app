import { gt, max } from 'drizzle-orm';
import cron from 'node-cron';

import type { Database } from '@/db/client';
import { movies } from '@/db/schema';
import { syncMovies } from '@/features/movies/sync';
import { TMDB_TIME_ZONE, type TmdbClient } from '@/features/movies/tmdb';
import { logger } from '@/lib/logger';
import { localDateToday } from '@/lib/time';

const FRESH_FOR_MS = 12 * 60 * 60 * 1000;

export async function runMovieSync(db: Database, tmdb: TmdbClient) {
  const started = Date.now();
  const result = await syncMovies(db, tmdb, localDateToday(TMDB_TIME_ZONE));
  logger.info({ ...result, ms: Date.now() - started }, 'Movies synced from TMDB');
  return result;
}

async function lastSyncedAt(db: Database) {
  const [row] = await db
    .select({ last: max(movies.syncedAt) })
    .from(movies)
    .where(gt(movies.tmdbId, 0));
  return row?.last ?? null;
}

export function startMovieSyncJob(db: Database, tmdb: TmdbClient, { runOnStart }: { runOnStart: boolean }) {
  const run = () =>
    runMovieSync(db, tmdb).catch((error: unknown) => logger.error({ err: error }, 'Movie sync failed'));

  const task = cron.schedule('0 4 * * *', run, { name: 'movie-sync', timezone: TMDB_TIME_ZONE, noOverlap: true });

  if (runOnStart) {
    void lastSyncedAt(db)
      .then((last) => (last && Date.now() - last.getTime() < FRESH_FOR_MS ? undefined : run()))
      .catch((error: unknown) => logger.error({ err: error }, 'Could not check the last movie sync'));
  }

  return task;
}
