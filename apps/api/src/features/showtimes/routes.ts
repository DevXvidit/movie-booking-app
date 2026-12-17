import {
  movieIdParamsSchema,
  showtimeDatesQuerySchema,
  showtimeIdParamsSchema,
  showtimeListQuerySchema,
  type CustomerCityList,
  type ShowtimeDates,
  type ShowtimeDetails,
  type ShowtimeList,
} from '@movie-booking/shared';
import { Router } from 'express';

import type { ShowtimesService } from '@/features/showtimes/service';
import { AppError } from '@/lib/app-error';

export function showtimeRoutes(showtimes: ShowtimesService) {
  const router = Router();

  router.get('/cities', async (_req, res) => {
    const body: CustomerCityList = { cities: await showtimes.cities() };
    res.json(body);
  });

  router.get('/movies/:id/showtime-dates', async (req, res) => {
    const { id } = movieIdParamsSchema.parse(req.params);
    const { city } = showtimeDatesQuerySchema.parse(req.query);
    const body: ShowtimeDates = { dates: await showtimes.dates(id, city) };
    res.json(body);
  });

  router.get('/movies/:id/showtimes', async (req, res) => {
    const { id } = movieIdParamsSchema.parse(req.params);
    const { city, date } = showtimeListQuerySchema.parse(req.query);
    const body: ShowtimeList = { cinemas: await showtimes.list(id, city, date) };
    res.json(body);
  });

  router.get('/showtimes/:id', async (req, res) => {
    const { id } = showtimeIdParamsSchema.parse(req.params);
    const showtime: ShowtimeDetails | null = await showtimes.get(id);
    if (!showtime) throw new AppError(404, 'showtime_not_found', 'This show is no longer available');
    res.json(showtime);
  });

  return router;
}
