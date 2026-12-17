import { and, eq, gt, inArray, sql } from 'drizzle-orm';

import { screens, showtimes, showtimeSeats } from '@/db/schema';
import { lockSeats, type Transaction } from '@/features/seats/lock';
import { AppError } from '@/lib/app-error';

export const isRunningOrAhead = and(eq(showtimes.status, 'scheduled'), gt(showtimes.endsAt, sql`now()`));

export const screenNotFound = () => new AppError(404, 'screen_not_found', 'This screen does not exist anymore');

export async function lockScreen(tx: Transaction, cinemaId: string, screenId: string) {
  const [screen] = await tx
    .select({ name: screens.name, formats: screens.formats })
    .from(screens)
    .where(and(eq(screens.id, screenId), eq(screens.cinemaId, cinemaId), eq(screens.isActive, true)))
    .for('update');
  if (!screen) throw screenNotFound();
  return screen;
}

export async function cancelShows(tx: Transaction, showtimeIds: string[], hasTickets: () => AppError): Promise<void> {
  if (showtimeIds.length === 0) return;
  const locked = await lockSeats(tx, inArray(showtimeSeats.showtimeId, showtimeIds));
  if (locked.some(({ status }) => status === 'held' || status === 'booked')) throw hasTickets();
  await tx.update(showtimes).set({ status: 'cancelled' }).where(inArray(showtimes.id, showtimeIds));
}
