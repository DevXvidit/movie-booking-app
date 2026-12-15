import type { CurrentUser } from '@movie-booking/shared';
import type { RequestHandler, Response } from 'express';

import type { AuthService } from '@/features/auth/service';
import { AppError } from '@/lib/app-error';

type AuthLocals = { user: CurrentUser; token: string };

const BEARER = /^Bearer (\S+)$/i;

export function requireUser(auth: AuthService): RequestHandler {
  return async (req, res, next) => {
    const token = BEARER.exec(req.get('authorization') ?? '')?.[1];
    const user = token ? await auth.userFromToken(token) : null;
    if (!token || !user) throw new AppError(401, 'not_logged_in', 'Log in to continue');
    Object.assign(res.locals, { user, token } satisfies AuthLocals);
    next();
  };
}

export function authLocals(res: Response): AuthLocals {
  return res.locals as AuthLocals;
}
