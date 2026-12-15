import { asc, eq, type SQL } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { seats, showtimeSeats } from '@/db/schema';

export type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];

export function lockSeats(tx: Transaction, where: SQL | undefined) {
  return tx
    .select({
      seatId: showtimeSeats.seatId,
      status: showtimeSeats.status,
      holdId: showtimeSeats.holdId,
      isActive: seats.isActive,
    })
    .from(showtimeSeats)
    .innerJoin(seats, eq(seats.id, showtimeSeats.seatId))
    .where(where)
    .orderBy(asc(showtimeSeats.seatId))
    .for('update', { of: showtimeSeats });
}
