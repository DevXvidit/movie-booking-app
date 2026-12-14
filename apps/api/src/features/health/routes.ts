import type { Health } from '@movie-booking/shared';
import { Router } from 'express';

export function healthRoutes(checkDatabase: () => Promise<boolean>) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const databaseUp = await checkDatabase();
    const health: Health = {
      status: databaseUp ? 'ok' : 'degraded',
      database: databaseUp ? 'up' : 'down',
      time: new Date().toISOString(),
    };
    res.status(databaseUp ? 200 : 503).json(health);
  });

  return router;
}
