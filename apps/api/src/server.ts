import { createApp } from '@/app';
import { env } from '@/config/env';
import { closeDatabase, db } from '@/db/client';
import { createAdminService } from '@/features/admin/service';
import { createBetterAuth } from '@/features/auth/better-auth';
import { createBrevoMailer } from '@/features/auth/brevo';
import { APP_NAME } from '@/features/auth/login-code-email';
import { createCodeSender } from '@/features/auth/send-code';
import { createAuthService } from '@/features/auth/service';
import { createBookingsService } from '@/features/bookings/service';
import { createCheckInService } from '@/features/check-in/service';
import { checkDatabase } from '@/features/health/service';
import { createMoviesService } from '@/features/movies/service';
import { createTmdbClient } from '@/features/movies/tmdb';
import { createPartnersService } from '@/features/partners/service';
import { createRazorpayClient } from '@/features/payments/razorpay';
import { createSeatsService } from '@/features/seats/service';
import { createShowtimesService } from '@/features/showtimes/service';
import { createVenuesService } from '@/features/venues/service';
import { startHoldExpiryJob } from '@/jobs/hold-expiry';
import { startMovieSyncJob } from '@/jobs/movie-sync';
import { startPaymentCheckJob } from '@/jobs/payment-check';
import { logger } from '@/lib/logger';
import { createSeatSockets } from '@/sockets/seats';

const betterAuth = createBetterAuth(db, {
  secret: env.BETTER_AUTH_SECRET,
  baseUrl: `http://localhost:${env.PORT}`,
});

const sendEmail =
  env.BREVO_API_KEY && env.MAIL_FROM_EMAIL
    ? createBrevoMailer({ apiKey: env.BREVO_API_KEY, fromEmail: env.MAIL_FROM_EMAIL, fromName: APP_NAME })
    : null;
if (!sendEmail) logger.warn('Email is not set up, so login codes are only written to this log');

const seatSockets = createSeatSockets();
const seats = createSeatsService(db, seatSockets.publish);

const paymentProvider =
  env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET
    ? createRazorpayClient({ keyId: env.RAZORPAY_KEY_ID, keySecret: env.RAZORPAY_KEY_SECRET })
    : null;
const bookings = createBookingsService(db, paymentProvider, seatSockets.publish);

const app = createApp({
  checkDatabase,
  auth: createAuthService(db, betterAuth, createCodeSender(sendEmail)),
  movies: createMoviesService(db),
  showtimes: createShowtimesService(db),
  seats,
  bookings,
  partners: createPartnersService(db),
  venues: createVenuesService(db),
  checkIn: createCheckInService(db),
  admin: createAdminService(db),
  paymentWebhookSecret: env.RAZORPAY_WEBHOOK_SECRET,
  trustProxyHops: env.TRUST_PROXY_HOPS,
});
const holdExpiry = startHoldExpiryJob(seats);
const paymentCheck = startPaymentCheckJob(bookings);
const movieSync = startMovieSyncJob(db, createTmdbClient(env.TMDB_API_KEY), { runOnStart: env.MOVIE_SYNC_ON_START });

const server = app.listen(env.PORT, (error) => {
  if (error) {
    logger.fatal({ err: error }, 'API failed to start');
    process.exit(1);
  }
  logger.info(`API listening on port ${env.PORT}`);
});

async function shutdown(signal: string) {
  logger.info(`${signal} received, shutting down`);
  await Promise.all([movieSync.stop(), holdExpiry.stop(), paymentCheck.stop()]);
  await seatSockets.close();
  server.close();
  await closeDatabase();
  process.exit(0);
}

seatSockets.attach(server);

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
