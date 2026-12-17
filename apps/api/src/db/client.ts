import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

import { env } from '@/config/env';
import * as schema from '@/db/schema';

const MAX_CONNECTIONS = 5;

const queryClient = postgres(env.DATABASE_URL, { max: MAX_CONNECTIONS, prepare: false, connect_timeout: 5 });

export const db = drizzle({ client: queryClient, schema, casing: 'snake_case' });

export type Database = typeof db;

export async function closeDatabase() {
  await queryClient.end({ timeout: 5 });
}
