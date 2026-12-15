import cron from 'node-cron';

import type { SeatsService } from '@/features/seats/service';
import { logger } from '@/lib/logger';

const EVERY_FIVE_SECONDS = '*/5 * * * * *';

export function startHoldExpiryJob(seats: SeatsService) {
  return cron.schedule(
    EVERY_FIVE_SECONDS,
    async () => {
      try {
        const count = await seats.expireHolds();
        if (count > 0) logger.info({ count }, 'Expired seat holds');
      } catch (error) {
        logger.error({ err: error }, 'Expiring seat holds failed');
      }
    },
    { name: 'hold-expiry', noOverlap: true },
  );
}
