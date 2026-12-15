import { pino } from 'pino';

import { env } from '@/config/env';

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
  enabled: env.NODE_ENV !== 'test',
});
