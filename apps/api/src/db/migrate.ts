import { migrate } from 'drizzle-orm/postgres-js/migrator';

import { closeDatabase, db } from '@/db/client';
import { logger } from '@/lib/logger';

try {
  await migrate(db, { migrationsFolder: new URL('./migrations', import.meta.url).pathname });
  logger.info('Migrations applied');
} catch (error) {
  logger.error({ err: error }, 'Migrations failed');
  process.exitCode = 1;
} finally {
  await closeDatabase();
}
