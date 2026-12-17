import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';

import { adminRoutes } from '@/features/admin/routes';
import type { AdminService } from '@/features/admin/service';
import { authRoutes } from '@/features/auth/routes';
import type { AuthService } from '@/features/auth/service';
import { bookingRoutes } from '@/features/bookings/routes';
import type { BookingsService } from '@/features/bookings/service';
import type { CheckInService } from '@/features/check-in/service';
import { healthRoutes } from '@/features/health/routes';
import { movieRoutes } from '@/features/movies/routes';
import type { MoviesService } from '@/features/movies/service';
import { partnerRoutes } from '@/features/partners/routes';
import type { PartnersService } from '@/features/partners/service';
import { webhookRoutes } from '@/features/payments/webhook-routes';
import { seatRoutes } from '@/features/seats/routes';
import type { SeatsService } from '@/features/seats/service';
import { showtimeRoutes } from '@/features/showtimes/routes';
import type { ShowtimesService } from '@/features/showtimes/service';
import type { VenuesService } from '@/features/venues/service';
import { logger } from '@/lib/logger';
import { errorHandler, notFound } from '@/middleware/error-handler';

export type AppDependencies = {
  checkDatabase: () => Promise<boolean>;
  auth: AuthService;
  movies: MoviesService;
  showtimes: ShowtimesService;
  seats: SeatsService;
  bookings: BookingsService;
  partners: PartnersService;
  venues: VenuesService;
  checkIn: CheckInService;
  admin: AdminService;
  paymentWebhookSecret?: string;
  trustProxyHops?: number;
};

export function createApp({
  checkDatabase,
  auth,
  movies,
  showtimes,
  seats,
  bookings,
  partners,
  venues,
  checkIn,
  admin,
  paymentWebhookSecret,
  trustProxyHops = 0,
}: AppDependencies) {
  const app = express();

  app.set('trust proxy', trustProxyHops);
  app.use(helmet());
  app.use(pinoHttp({ logger }));
  app.use(rateLimit({ windowMs: 60_000, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false }));
  app.use(webhookRoutes(bookings, paymentWebhookSecret));
  app.use(express.json({ limit: '100kb' }));

  app.use('/health', healthRoutes(checkDatabase));
  app.use(authRoutes(auth));
  app.use('/movies', movieRoutes(movies));
  app.use(showtimeRoutes(showtimes));
  app.use(seatRoutes(seats, auth));
  app.use(bookingRoutes(bookings, auth));
  app.use(partnerRoutes({ auth, partners, venues, checkIn }));
  app.use('/admin', adminRoutes(admin, auth));

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
