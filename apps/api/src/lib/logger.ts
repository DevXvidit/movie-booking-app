import { pino } from 'pino';

import { env } from '@/config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  enabled: env.NODE_ENV !== 'test',
});
