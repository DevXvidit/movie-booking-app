import {
  addPartnerBodySchema,
  cinemaReviewBodySchema,
  idParamsSchema,
  reviewBodySchema,
  type AdminPartners,
  type Created,
} from '@movie-booking/shared';
import { Router } from 'express';

import type { AdminService } from '@/features/admin/service';
import type { AuthService } from '@/features/auth/service';
import { requirePlatformAdmin } from '@/features/partners/access';
import { authLocals, requireUser } from '@/middleware/auth';

export function adminRoutes(admin: AdminService, auth: AuthService) {
  const router = Router();

  router.use(requireUser(auth), (_req, res, next) => {
    requirePlatformAdmin(authLocals(res).user);
    next();
  });

  router.get('/partners', async (_req, res) => {
    const body: AdminPartners = await admin.partners();
    res.json(body);
  });

  router.post('/partners', async (req, res) => {
    const body: Created = await admin.addPartner(authLocals(res).user, addPartnerBodySchema.parse(req.body));
    res.status(201).json(body);
  });

  router.post('/partners/:id/review', async (req, res) => {
    const { id } = idParamsSchema.parse(req.params);
    await admin.reviewPartner(authLocals(res).user, id, reviewBodySchema.parse(req.body));
    res.status(204).end();
  });

  router.post('/cinemas/:id/review', async (req, res) => {
    const { id } = idParamsSchema.parse(req.params);
    await admin.reviewCinema(id, cinemaReviewBodySchema.parse(req.body).approve);
    res.status(204).end();
  });

  return router;
}
