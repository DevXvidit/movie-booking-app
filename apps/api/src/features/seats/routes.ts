import {
  holdIdParamsSchema,
  holdSeatsBodySchema,
  showtimeIdParamsSchema,
  type CurrentHold,
  type SeatHold,
  type SeatMap,
} from '@movie-booking/shared';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import type { AuthService } from '@/features/auth/service';
import type { SeatsService } from '@/features/seats/service';
import { AppError } from '@/lib/app-error';
import { authLocals, requireUser } from '@/middleware/auth';

const holdLimit = () =>
  rateLimit({
    windowMs: 60_000,
    limit: 30,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError(429, 'too_many_requests', 'Too many tries. Wait a minute')),
  });

export function seatRoutes(seats: SeatsService, auth: AuthService) {
  const router = Router();

  router.get('/showtimes/:id/seats', async (req, res) => {
    const { id } = showtimeIdParamsSchema.parse(req.params);
    const map: SeatMap | null = await seats.map(id);
    if (!map) throw new AppError(404, 'showtime_not_found', 'This show is no longer available');
    res.json(map);
  });

  router.get('/showtimes/:id/hold', requireUser(auth), async (req, res) => {
    const { id } = showtimeIdParamsSchema.parse(req.params);
    const body: CurrentHold = { hold: await seats.currentHold(authLocals(res).user.id, id) };
    res.json(body);
  });

  router.post('/showtimes/:id/hold', holdLimit(), requireUser(auth), async (req, res) => {
    const { id } = showtimeIdParamsSchema.parse(req.params);
    const { seatIds } = holdSeatsBodySchema.parse(req.body);
    const hold: SeatHold = await seats.hold(authLocals(res).user.id, id, seatIds);
    res.status(201).json(hold);
  });

  router.delete('/holds/:id', requireUser(auth), async (req, res) => {
    const { id } = holdIdParamsSchema.parse(req.params);
    await seats.release(authLocals(res).user.id, id);
    res.status(204).end();
  });

  return router;
}
