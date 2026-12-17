import {
  buildSeatsFromTemplate,
  type Created,
  type ScreenDetails,
  type ScreenInput,
  type ScreenUpdate,
} from '@movie-booking/shared';
import { and, asc, eq, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { screens, seats, showtimes } from '@/db/schema';
import type { Transaction } from '@/features/seats/lock';
import { cancelShows, isRunningOrAhead, lockScreen, screenNotFound } from '@/features/venues/shows';
import { AppError } from '@/lib/app-error';
import { isDuplicateError } from '@/lib/postgres-errors';

const isSold = sql`exists (
  select 1 from showtime_seats ss
  where ss.showtime_id = "showtimes"."id" and ss.status = 'booked'
)`;

async function withFreeName<T>(work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (error) {
    if (isDuplicateError(error)) {
      throw new AppError(409, 'screen_name_taken', 'This cinema already has a screen with that name');
    }
    throw error;
  }
}

async function insertScreen(tx: Transaction, cinemaId: string, { name, formats, layout }: ScreenInput): Promise<Created> {
  const { gridRows, gridCols, seats: layoutSeats } = buildSeatsFromTemplate(layout);
  const [screen] = await tx
    .insert(screens)
    .values({ cinemaId, name, gridRows, gridCols, formats: [...new Set(formats)] })
    .returning({ id: screens.id });
  if (!screen) throw new Error('The screen was not created');
  await tx.insert(seats).values(layoutSeats.map((seat) => ({ ...seat, screenId: screen.id })));
  return screen;
}

function findShows(tx: Transaction, screenId: string) {
  return tx
    .select({ id: showtimes.id, format: showtimes.format })
    .from(showtimes)
    .where(and(eq(showtimes.screenId, screenId), isRunningOrAhead));
}

export async function readScreen(db: Database, cinemaId: string, screenId: string): Promise<ScreenDetails> {
  const [screen] = await db
    .select({
      id: screens.id,
      name: screens.name,
      formats: screens.formats,
      gridRows: screens.gridRows,
      gridCols: screens.gridCols,
    })
    .from(screens)
    .where(and(eq(screens.id, screenId), eq(screens.cinemaId, cinemaId), eq(screens.isActive, true)));
  if (!screen) throw screenNotFound();

  const [layout, [shows]] = await Promise.all([
    db
      .select({
        rowLabel: seats.rowLabel,
        gridRow: seats.gridRow,
        gridCol: seats.gridCol,
        seatType: seats.seatType,
      })
      .from(seats)
      .where(eq(seats.screenId, screenId))
      .orderBy(asc(seats.gridRow), asc(seats.gridCol)),
    db
      .select({
        upcoming: sql<number>`count(*)::int`,
        sold: sql<number>`(count(*) filter (where ${isSold}))::int`,
      })
      .from(showtimes)
      .where(and(eq(showtimes.screenId, screenId), isRunningOrAhead)),
  ]);
  return { ...screen, seats: layout, upcomingShows: shows?.upcoming ?? 0, soldShows: shows?.sold ?? 0 };
}

export function createScreen(db: Database, cinemaId: string, input: ScreenInput): Promise<Created> {
  return withFreeName(db.transaction((tx) => insertScreen(tx, cinemaId, input)));
}

export function saveScreen(
  db: Database,
  cinemaId: string,
  screenId: string,
  { name, formats, layout }: ScreenUpdate,
): Promise<void> {
  return withFreeName(
    db.transaction(async (tx) => {
      await lockScreen(tx, cinemaId, screenId);
      const shows = await findShows(tx, screenId);
      if (shows.some(({ format }) => !formats.includes(format))) {
        throw new AppError(409, 'format_in_use', 'Upcoming shows on this screen use that format');
      }
      if (!layout) {
        await tx
          .update(screens)
          .set({ name, formats: [...new Set(formats)] })
          .where(eq(screens.id, screenId));
        return;
      }
      if (shows.length > 0) {
        throw new AppError(409, 'screen_has_shows', 'The seats cannot change while this screen has upcoming shows');
      }
      await tx.update(screens).set({ isActive: false }).where(eq(screens.id, screenId));
      await insertScreen(tx, cinemaId, { name, formats, layout });
    }),
  );
}

export function retireScreen(db: Database, cinemaId: string, screenId: string): Promise<void> {
  return db.transaction(async (tx) => {
    await lockScreen(tx, cinemaId, screenId);
    const shows = await findShows(tx, screenId);
    await cancelShows(
      tx,
      shows.map(({ id }) => id),
      () => new AppError(409, 'screen_has_tickets', 'Tickets are sold for upcoming shows on this screen'),
    );
    await tx.update(screens).set({ isActive: false }).where(eq(screens.id, screenId));
  });
}
