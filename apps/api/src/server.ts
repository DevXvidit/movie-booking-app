import { createApp } from '@/app';
import { env } from '@/config/env';
import { closeDatabase } from '@/db/client';
import { checkDatabase } from '@/features/health/service';
import { logger } from '@/lib/logger';

const app = createApp({ checkDatabase });

const server = app.listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'API failed to start');
    process.exit(1);
  }
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

async function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down`);
  server.close();
  await closeDatabase();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
