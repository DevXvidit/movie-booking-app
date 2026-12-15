import {
  bookingIdParamsSchema,
  holdIdParamsSchema,
  type Booking,
  type BookingCheckout,
  type BookingList,
} from '@movie-booking/shared';
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';

import type { AuthService } from '@/features/auth/service';
import type { BookingsService } from '@/features/bookings/service';
import { AppError } from '@/lib/app-error';
import { authLocals, requireUser } from '@/middleware/auth';

function orNotFound(booking: Booking | null): Booking {
  if (!booking) throw new AppError(404, 'booking_not_found', 'This booking does not exist');
  return booking;
}

export function bookingRoutes(bookings: BookingsService, auth: AuthService) {
  const router = Router();
  const paymentLimit = rateLimit({
    windowMs: 60_000,
    limit: 60,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError(429, 'too_many_requests', 'Too many tries. Wait a minute')),
  });

  router.post('/holds/:id/booking', paymentLimit, requireUser(auth), async (req, res) => {
    const { id } = holdIdParamsSchema.parse(req.params);
    const body: BookingCheckout = await bookings.start(authLocals(res).user.id, id);
    res.json(body);
  });

  router.post('/bookings/:id/payment/check', paymentLimit, requireUser(auth), async (req, res) => {
    const { id } = bookingIdParamsSchema.parse(req.params);
    res.json(orNotFound(await bookings.checkPayment(authLocals(res).user.id, id)));
  });

  router.get('/bookings', requireUser(auth), async (_req, res) => {
    const body: BookingList = await bookings.list(authLocals(res).user.id);
    res.json(body);
  });

  router.post('/bookings/:id/cancel', paymentLimit, requireUser(auth), async (req, res) => {
    const { id } = bookingIdParamsSchema.parse(req.params);
    res.json(orNotFound(await bookings.cancel(authLocals(res).user.id, id)));
  });

  return router;
}
