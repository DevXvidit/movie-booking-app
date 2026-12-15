import cron from 'node-cron';

import type { BookingsService } from '@/features/bookings/service';
import { logger } from '@/lib/logger';

const EVERY_THIRTY_SECONDS = '*/30 * * * * *';

export function startPaymentCheckJob(bookings: BookingsService) {
  return cron.schedule(
    EVERY_THIRTY_SECONDS,
    () => bookings.reconcile().catch((error: unknown) => logger.error({ err: error }, 'Checking payments failed')),
    { name: 'payment-check', noOverlap: true },
  );
}
