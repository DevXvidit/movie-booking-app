import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';

import { healthRoutes } from '@/features/health/routes';
import { logger } from '@/lib/logger';
import { errorHandler, notFound } from '@/middleware/error-handler';

export type AppDependencies = {
  checkDatabase: () => Promise<boolean>;
};

export function createApp({ checkDatabase }: AppDependencies) {
  const app = express();

  app.use(helmet());
  app.use(pinoHttp({ logger }));
  app.use(rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));
  app.use(express.json({ limit: '100kb' }));

  app.use('/health', healthRoutes(checkDatabase));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
