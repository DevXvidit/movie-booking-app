import {
  checkInBodySchema,
  cinemaShowParamsSchema,
  dayQuerySchema,
  idParamsSchema,
  inviteBodySchema,
  memberParamsSchema,
  memberRoleBodySchema,
  screenInputSchema,
  screenParamsSchema,
  screenUpdateSchema,
  showInputSchema,
  type CheckInResult,
  type CinemaDay,
  type CityList,
  type Created,
  type Partner,
  type ScreenDetails,
} from '@movie-booking/shared';
import { Router } from 'express';

import type { AuthService } from '@/features/auth/service';
import type { CheckInService } from '@/features/check-in/service';
import type { PartnersService } from '@/features/partners/service';
import type { VenuesService } from '@/features/venues/service';
import { authLocals, requireUser } from '@/middleware/auth';

type PartnerRoutesDependencies = {
  auth: AuthService;
  partners: PartnersService;
  venues: VenuesService;
  checkIn: CheckInService;
};

export function partnerRoutes({ auth, partners, venues, checkIn }: PartnerRoutesDependencies) {
  const router = Router();
  const loggedIn = requireUser(auth);

  router.get('/partner-cities', loggedIn, async (_req, res) => {
    const body: CityList = { cities: await partners.cities() };
    res.json(body);
  });

  router.get('/partners/:id', loggedIn, async (req, res) => {
    const { id } = idParamsSchema.parse(req.params);
    const body: Partner = await partners.get(authLocals(res).user, id);
    res.json(body);
  });

  router.post('/partners/:id/members', loggedIn, async (req, res) => {
    const { id } = idParamsSchema.parse(req.params);
    await partners.invite(authLocals(res).user, id, inviteBodySchema.parse(req.body));
    res.status(204).end();
  });

  router.patch('/partners/:id/members/:memberId', loggedIn, async (req, res) => {
    const { id, memberId } = memberParamsSchema.parse(req.params);
    const { role } = memberRoleBodySchema.parse(req.body);
    await partners.changeRole(authLocals(res).user, id, memberId, role);
    res.status(204).end();
  });

  router.delete('/partners/:id/members/:memberId', loggedIn, async (req, res) => {
    const { id, memberId } = memberParamsSchema.parse(req.params);
    await partners.removeMember(authLocals(res).user, id, memberId);
    res.status(204).end();
  });

  router.post('/cinemas/:id/screens', loggedIn, async (req, res) => {
    const { id } = idParamsSchema.parse(req.params);
    const body: Created = await venues.addScreen(authLocals(res).user, id, screenInputSchema.parse(req.body));
    res.status(201).json(body);
  });

  router.get('/cinemas/:id/screens/:screenId', loggedIn, async (req, res) => {
    const { id, screenId } = screenParamsSchema.parse(req.params);
    const body: ScreenDetails = await venues.screen(authLocals(res).user, id, screenId);
    res.json(body);
  });

  router.patch('/cinemas/:id/screens/:screenId', loggedIn, async (req, res) => {
    const { id, screenId } = screenParamsSchema.parse(req.params);
    await venues.updateScreen(authLocals(res).user, id, screenId, screenUpdateSchema.parse(req.body));
    res.status(204).end();
  });

  router.delete('/cinemas/:id/screens/:screenId', loggedIn, async (req, res) => {
    const { id, screenId } = screenParamsSchema.parse(req.params);
    await venues.removeScreen(authLocals(res).user, id, screenId);
    res.status(204).end();
  });

  router.get('/cinemas/:id/day', loggedIn, async (req, res) => {
    const { id } = idParamsSchema.parse(req.params);
    const { date } = dayQuerySchema.parse(req.query);
    const body: CinemaDay = await venues.day(authLocals(res).user, id, date);
    res.json(body);
  });

  router.post('/cinemas/:id/showtimes', loggedIn, async (req, res) => {
    const { id } = idParamsSchema.parse(req.params);
    const body: Created = await venues.addShow(authLocals(res).user, id, showInputSchema.parse(req.body));
    res.status(201).json(body);
  });

  router.delete('/cinemas/:id/showtimes/:showtimeId', loggedIn, async (req, res) => {
    const { id, showtimeId } = cinemaShowParamsSchema.parse(req.params);
    await venues.removeShow(authLocals(res).user, id, showtimeId);
    res.status(204).end();
  });

  router.post('/tickets/check-in', loggedIn, async (req, res) => {
    const { code } = checkInBodySchema.parse(req.body);
    const body: CheckInResult = await checkIn.checkIn(authLocals(res).user, code);
    res.json(body);
  });

  return router;
}
