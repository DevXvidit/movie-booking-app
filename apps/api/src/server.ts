import { createApp } from '@/app';
import { env } from '@/config/env';
import { closeDatabase, db } from '@/db/client';
import { checkDatabase } from '@/features/health/service';
import { createMoviesService } from '@/features/movies/service';
import { createTmdbClient } from '@/features/movies/tmdb';
import { startMovieSyncJob } from '@/jobs/movie-sync';
import { logger } from '@/lib/logger';

const app = createApp({ checkDatabase, movies: createMoviesService(db) });
const movieSync = startMovieSyncJob(db, createTmdbClient(env.TMDB_API_KEY), { runOnStart: env.MOVIE_SYNC_ON_START });

const server = app.listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'API failed to start');
    process.exit(1);
  }
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

async function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down`);
  await movieSync.stop();
  server.close();
  await closeDatabase();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
