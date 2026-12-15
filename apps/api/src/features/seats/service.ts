import { HOLD_MINUTES, type SeatHold, type SeatMap, type SeatsChanged } from '@movie-booking/shared';
import { and, asc, eq, gt, inArray, lte, or, sql, type SQL } from 'drizzle-orm';

import type { Database } from '@/db/client';
import {
  cinemas,
  partners,
  screens,
  seatHolds,
  seats,
  showtimePrices,
  showtimes,
  showtimeSeats,
} from '@/db/schema';
import { isBookable } from '@/features/showtimes/bookable';
import { AppError } from '@/lib/app-error';

export type SeatsService = {
  map: (showtimeId: string) => Promise<SeatMap | null>;
  currentHold: (userId: string, showtimeId: string) => Promise<SeatHold | null>;
  hold: (userId: string, showtimeId: string, seatIds: string[]) => Promise<SeatHold>;
  release: (userId: string, holdId: string) => Promise<void>;
  expireHolds: () => Promise<number>;
};

export type PublishSeats = (event: SeatsChanged) => void;

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0];
type Change = SeatsChanged['changes'][number];

const EXPIRY_BATCH = 50;

const available = (seatId: string): Change => ({ seatId, availability: 'available' });
const taken = (seatId: string): Change => ({ seatId, availability: 'taken' });

function lockSeats(tx: Transaction, where: SQL | undefined) {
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

async function freeSeats(tx: Transaction, holdId: string): Promise<string[]> {
  await lockSeats(tx, eq(showtimeSeats.holdId, holdId));
  const freed = await tx
    .update(showtimeSeats)
    .set({ status: 'available', holdId: null })
    .where(eq(showtimeSeats.holdId, holdId))
    .returning({ seatId: showtimeSeats.seatId });
  return freed.map(({ seatId }) => seatId);
}

async function findBookableShow(db: Database | Transaction, showtimeId: string) {
  const [show] = await db
    .select({ gridRows: screens.gridRows, gridCols: screens.gridCols })
    .from(showtimes)
    .innerJoin(screens, eq(screens.id, showtimes.screenId))
    .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
    .innerJoin(partners, eq(partners.id, cinemas.partnerId))
    .where(and(eq(showtimes.id, showtimeId), isBookable));
  return show ?? null;
}

async function readHold(db: Database | Transaction, userId: string, showtimeId: string): Promise<SeatHold | null> {
  const rows = await db
    .select({
      id: seatHolds.id,
      secondsLeft: sql<number>`floor(extract(epoch from ${seatHolds.expiresAt} - now()))::int`,
      currency: cinemas.currency,
      seatId: seats.id,
      rowLabel: seats.rowLabel,
      number: seats.number,
      seatType: seats.seatType,
      priceMinor: showtimePrices.priceMinor,
    })
    .from(seatHolds)
    .innerJoin(showtimes, eq(showtimes.id, seatHolds.showtimeId))
    .innerJoin(cinemas, eq(cinemas.id, showtimes.cinemaId))
    .innerJoin(showtimeSeats, eq(showtimeSeats.holdId, seatHolds.id))
    .innerJoin(seats, eq(seats.id, showtimeSeats.seatId))
    .innerJoin(
      showtimePrices,
      and(eq(showtimePrices.showtimeId, showtimes.id), eq(showtimePrices.seatType, seats.seatType)),
    )
    .where(
      and(
        eq(seatHolds.userId, userId),
        eq(seatHolds.showtimeId, showtimeId),
        eq(seatHolds.status, 'active'),
        gt(seatHolds.expiresAt, sql`now()`),
      ),
    )
    .orderBy(asc(seats.gridRow), asc(seats.gridCol));

  const [first] = rows;
  if (!first) return null;
  return {
    id: first.id,
    showtimeId,
    secondsLeft: first.secondsLeft,
    currency: first.currency,
    totalMinor: rows.reduce((total, seat) => total + seat.priceMinor, 0),
    seats: rows.map(({ seatId, rowLabel, number, seatType, priceMinor }) => ({
      id: seatId,
      label: `${rowLabel}${number}`,
      seatType,
      priceMinor,
    })),
  };
}

export function createSeatsService(db: Database, publish: PublishSeats): SeatsService {
  async function endHold(where: SQL | undefined, status: 'released' | 'expired'): Promise<boolean> {
    const ended = await db.transaction(async (tx) => {
      const [hold] = await tx
        .update(seatHolds)
        .set({ status })
        .where(and(where, eq(seatHolds.status, 'active')))
        .returning({ id: seatHolds.id, showtimeId: seatHolds.showtimeId });
      return hold ? { showtimeId: hold.showtimeId, seatIds: await freeSeats(tx, hold.id) } : null;
    });
    if (!ended) return false;
    publish({ showtimeId: ended.showtimeId, changes: ended.seatIds.map(available) });
    return true;
  }

  return {
    async map(showtimeId) {
      const show = await findBookableShow(db, showtimeId);
      if (!show) return null;

      const rows = await db
        .select({
          id: seats.id,
          rowLabel: seats.rowLabel,
          number: seats.number,
          gridRow: seats.gridRow,
          gridCol: seats.gridCol,
          seatType: seats.seatType,
          isAccessible: seats.isAccessible,
          isActive: seats.isActive,
          status: showtimeSeats.status,
        })
        .from(showtimeSeats)
        .innerJoin(seats, eq(seats.id, showtimeSeats.seatId))
        .where(eq(showtimeSeats.showtimeId, showtimeId))
        .orderBy(asc(seats.gridRow), asc(seats.gridCol));

      return {
        ...show,
        seats: rows.map(({ status, isActive, ...seat }) => ({
          ...seat,
          availability: isActive && status === 'available' ? 'available' : 'taken',
        })),
      };
    },

    currentHold(userId, showtimeId) {
      return readHold(db, userId, showtimeId);
    },

    async hold(userId, showtimeId, seatIds) {
      const { hold, freed } = await db.transaction(async (tx) => {
        await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`${userId}:${showtimeId}`}, 0))`);
        if (!(await findBookableShow(tx, showtimeId))) {
          throw new AppError(404, 'showtime_not_found', 'This show is no longer available');
        }

        const [previous] = await tx
          .select({ id: seatHolds.id })
          .from(seatHolds)
          .where(
            and(eq(seatHolds.userId, userId), eq(seatHolds.showtimeId, showtimeId), eq(seatHolds.status, 'active')),
          )
          .for('update');

        const locked = await lockSeats(
          tx,
          and(
            eq(showtimeSeats.showtimeId, showtimeId),
            previous
              ? or(inArray(showtimeSeats.seatId, seatIds), eq(showtimeSeats.holdId, previous.id))
              : inArray(showtimeSeats.seatId, seatIds),
          ),
        );
        const wanted = new Set(seatIds);
        const free = locked.filter(
          (seat) =>
            wanted.has(seat.seatId) &&
            seat.isActive &&
            (seat.status === 'available' || (previous && seat.holdId === previous.id)),
        );
        if (free.length !== wanted.size) {
          throw new AppError(409, 'seats_taken', 'Someone just took one of these seats');
        }

        const freedIds = previous ? await freeSeats(tx, previous.id) : [];
        if (previous) await tx.update(seatHolds).set({ status: 'released' }).where(eq(seatHolds.id, previous.id));

        const [created] = await tx
          .insert(seatHolds)
          .values({ userId, showtimeId, expiresAt: sql`now() + make_interval(mins => ${HOLD_MINUTES})` })
          .returning({ id: seatHolds.id });
        if (!created) throw new Error('The seat hold was not created');
        await tx
          .update(showtimeSeats)
          .set({ status: 'held', holdId: created.id })
          .where(and(eq(showtimeSeats.showtimeId, showtimeId), inArray(showtimeSeats.seatId, seatIds)));

        const current = await readHold(tx, userId, showtimeId);
        if (current?.seats.length !== seatIds.length) throw new Error('A held seat has no price');
        return { hold: current, freed: freedIds.filter((id) => !wanted.has(id)) };
      });

      publish({ showtimeId, changes: [...freed.map(available), ...seatIds.map(taken)] });
      return hold;
    },

    async release(userId, holdId) {
      await endHold(and(eq(seatHolds.id, holdId), eq(seatHolds.userId, userId)), 'released');
    },

    async expireHolds() {
      const expired = await db
        .select({ id: seatHolds.id })
        .from(seatHolds)
        .where(and(eq(seatHolds.status, 'active'), lte(seatHolds.expiresAt, sql`now()`)))
        .limit(EXPIRY_BATCH);
      let count = 0;
      for (const { id } of expired) {
        if (await endHold(eq(seatHolds.id, id), 'expired')) count += 1;
      }
      return count;
    },
  };
}
