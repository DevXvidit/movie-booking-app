import {
  loginBodySchema,
  sendCodeBodySchema,
  updateMeBodySchema,
  type CurrentUser,
  type LoginResult,
} from '@movie-booking/shared';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import type { AuthService } from '@/features/auth/service';
import { AppError } from '@/lib/app-error';
import { authLocals, requireUser } from '@/middleware/auth';

const TEN_MINUTES = 10 * 60 * 1000;

function limitAttempts(limit: number) {
  return rateLimit({
    windowMs: TEN_MINUTES,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError(429, 'too_many_requests', 'Too many tries. Wait a few minutes')),
  });
}

export function authRoutes(auth: AuthService) {
  const router = Router();

  router.post('/auth/code', limitAttempts(5), async (req, res) => {
    const { email } = sendCodeBodySchema.parse(req.body);
    await auth.sendCode(email);
    res.status(204).end();
  });

  router.post('/auth/login', limitAttempts(15), async (req, res) => {
    const { email, code } = loginBodySchema.parse(req.body);
    const body: LoginResult = await auth.login(email, code);
    res.json(body);
  });

  router.post('/auth/logout', requireUser(auth), async (_req, res) => {
    await auth.logout(authLocals(res).token);
    res.status(204).end();
  });

  router.get('/me', requireUser(auth), (_req, res) => {
    const body: CurrentUser = authLocals(res).user;
    res.json(body);
  });

  router.patch('/me', requireUser(auth), async (req, res) => {
    const { name } = updateMeBodySchema.parse(req.body);
    const body: CurrentUser = await auth.rename(authLocals(res).user.id, name);
    res.json(body);
  });

  return router;
}
