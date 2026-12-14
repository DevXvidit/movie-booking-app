import type { ShowtimeFormat } from '@movie-booking/shared';
import { desc, lt, lte } from 'drizzle-orm';

import { movies, showtimePrices, showtimeSeats, showtimes } from '@/db/schema';
import { CLEANING_MINUTES, SEED_DAYS, seedMovies, seedPrice, showSlots } from '@/db/seed/data';
import type { SeededScreen, Transaction } from '@/db/seed/venues';
import { addLocalDays, localDateToday, localToUtc } from '@/lib/time';

const SEAT_BATCH = 5000;
const SCHEDULED_MOVIES = 8;
const FALLBACK_RUNTIME = 150;

type ScheduledMovie = { id: string; runtimeMinutes: number | null; originalLanguage: string };

function pickFormat(screen: SeededScreen, slotIndex: number): ShowtimeFormat {
  if (screen.formats.includes('imax') && slotIndex >= 2) return 'imax';
  if (screen.formats.includes('3d') && slotIndex === 1) return '3d';
  return screen.formats.includes('2d') ? '2d' : screen.formats[0]!;
}

async function moviesToSchedule(tx: Transaction, today: string) {
  await tx.delete(movies).where(lt(movies.tmdbId, 0));

  const synced = await tx
    .select({ id: movies.id, runtimeMinutes: movies.runtimeMinutes, originalLanguage: movies.originalLanguage })
    .from(movies)
    .where(lte(movies.releaseDate, today))
    .orderBy(desc(movies.popularity))
    .limit(SCHEDULED_MOVIES);
  if (synced.length > 0) return { scheduled: synced, source: 'tmdb' as const };

  const placeholders = await tx
    .insert(movies)
    .values(
      seedMovies.map((movie) => ({
        tmdbId: movie.tmdbId,
        title: movie.title,
        originalTitle: movie.title,
        overview: `${movie.title} is placeholder data until the TMDB sync runs.`,
        runtimeMinutes: movie.runtime,
        releaseDate: addLocalDays(today, movie.daysFromToday),
        originalLanguage: movie.language,
        certificate: movie.certificate,
      })),
    )
    .returning({
      id: movies.id,
      runtimeMinutes: movies.runtimeMinutes,
      originalLanguage: movies.originalLanguage,
      releaseDate: movies.releaseDate,
    });
  return {
    scheduled: placeholders.filter((movie) => movie.releaseDate !== null && movie.releaseDate <= today),
    source: 'placeholders' as const,
  };
}

function planScreen(screen: SeededScreen, screenIndex: number, scheduled: ScheduledMovie[], now: Date) {
  const today = localDateToday(screen.timeZone);
  const planned = [];
  let previousEnd = 0;

  for (let day = 0; day < SEED_DAYS; day += 1) {
    for (const [slotIndex, slot] of showSlots.entries()) {
      const startsAt = localToUtc(addLocalDays(today, day), slot, screen.timeZone);
      const movie = scheduled[(screenIndex + day + slotIndex) % scheduled.length]!;
      const minutes = (movie.runtimeMinutes ?? FALLBACK_RUNTIME) + CLEANING_MINUTES;
      const endsAt = new Date(startsAt.getTime() + minutes * 60_000);
      if (startsAt <= now || startsAt.getTime() < previousEnd) continue;
      previousEnd = endsAt.getTime();
      planned.push({
        movieId: movie.id,
        screenId: screen.id,
        cinemaId: screen.cinemaId,
        startsAt,
        endsAt,
        language: movie.originalLanguage,
        format: pickFormat(screen, slotIndex),
      });
    }
  }
  return planned;
}

export async function seedMoviesAndShowtimes(tx: Transaction, screens: SeededScreen[]) {
  const { scheduled, source } = await moviesToSchedule(tx, localDateToday('Asia/Kolkata'));
  const now = new Date();
  let showtimeCount = 0;
  let seatCount = 0;

  for (const [screenIndex, screen] of screens.entries()) {
    const planned = planScreen(screen, screenIndex, scheduled, now);
    if (planned.length === 0) continue;

    const inserted = await tx
      .insert(showtimes)
      .values(planned)
      .returning({ id: showtimes.id, format: showtimes.format });

    await tx.insert(showtimePrices).values(
      inserted.flatMap((showtime) =>
        [...screen.seatTypes].map((seatType) => ({
          showtimeId: showtime.id,
          seatType,
          priceMinor: seedPrice(seatType, showtime.format),
        })),
      ),
    );

    const seatRows = inserted.flatMap((showtime) =>
      screen.seatIds.map((seatId) => ({ showtimeId: showtime.id, seatId })),
    );
    for (let start = 0; start < seatRows.length; start += SEAT_BATCH) {
      await tx.insert(showtimeSeats).values(seatRows.slice(start, start + SEAT_BATCH));
    }

    showtimeCount += inserted.length;
    seatCount += seatRows.length;
  }

  return { movieSource: source, scheduledMovies: scheduled.length, showtimeCount, seatCount };
}
