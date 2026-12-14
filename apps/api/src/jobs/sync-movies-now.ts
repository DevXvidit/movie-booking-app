import { env } from '@/config/env';
import { closeDatabase, db } from '@/db/client';
import { createTmdbClient } from '@/features/movies/tmdb';
import { runMovieSync } from '@/jobs/movie-sync';
import { logger } from '@/lib/logger';

try {
  await runMovieSync(db, createTmdbClient(env.TMDB_API_KEY));
} catch (error) {
  logger.error({ err: error }, 'Movie sync failed');
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
