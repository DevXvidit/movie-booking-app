import { inArray, sql } from 'drizzle-orm';

import type { Database } from '@/db/client';
import { genres, movieGenres, movies } from '@/db/schema';
import type { TmdbClient } from '@/features/movies/tmdb';
import { mapTmdbMovie, type MappedMovie } from '@/features/movies/tmdb-mapping';
import { mapWithConcurrency } from '@/lib/concurrency';
import { logger } from '@/lib/logger';
import { addLocalDays } from '@/lib/time';

const NOW_SHOWING_DAYS_BACK = 42;
const COMING_SOON_DAYS_AHEAD = 90;
const NOW_SHOWING_PAGES = 2;
const COMING_SOON_PAGES = 1;
const DETAIL_REQUESTS_AT_ONCE = 4;

type MovieSyncResult = { found: number; saved: number; failed: number };

const excluded = (...columns: string[]) =>
  Object.fromEntries(
    columns.map((column) => [column, sql.raw(`excluded.${column.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`)}`)]),
  );

async function discover(tmdb: TmdbClient, from: string, to: string, pages: number) {
  const ids: number[] = [];
  for (let page = 1; page <= pages; page += 1) {
    const result = await tmdb.discoverIds({ from, to, page });
    ids.push(...result.ids);
    if (page >= result.totalPages) break;
  }
  return ids;
}

export async function syncMovies(db: Database, tmdb: TmdbClient, today: string): Promise<MovieSyncResult> {
  const ids = [
    ...new Set([
      ...(await discover(tmdb, addLocalDays(today, -NOW_SHOWING_DAYS_BACK), today, NOW_SHOWING_PAGES)),
      ...(await discover(tmdb, addLocalDays(today, 1), addLocalDays(today, COMING_SOON_DAYS_AHEAD), COMING_SOON_PAGES)),
    ]),
  ];

  const fetched = await mapWithConcurrency(ids, DETAIL_REQUESTS_AT_ONCE, async (id) => {
    try {
      return mapTmdbMovie(await tmdb.movie(id));
    } catch (error) {
      logger.warn({ err: error, tmdbId: id }, 'Skipped a TMDB movie');
      return null;
    }
  });
  const mapped = fetched.filter((movie): movie is MappedMovie => movie !== null);
  if (mapped.length > 0) await saveMovies(db, mapped);

  return { found: ids.length, saved: mapped.length, failed: ids.length - mapped.length };
}

async function saveMovies(db: Database, mapped: MappedMovie[]) {
  const genreList = [...new Map(mapped.flatMap((movie) => movie.genres).map((g) => [g.tmdbId, g])).values()];

  await db.transaction(async (tx) => {
    const genreRows = genreList.length
      ? await tx
          .insert(genres)
          .values(genreList)
          .onConflictDoUpdate({ target: genres.tmdbId, set: excluded('name') })
          .returning({ id: genres.id, tmdbId: genres.tmdbId })
      : [];
    const genreId = new Map(genreRows.map((row) => [row.tmdbId, row.id]));

    const movieRows = await tx
      .insert(movies)
      .values(mapped.map(({ genres: _genres, ...movie }) => ({ ...movie, syncedAt: new Date() })))
      .onConflictDoUpdate({
        target: movies.tmdbId,
        set: excluded(
          'title',
          'originalTitle',
          'overview',
          'posterPath',
          'backdropPath',
          'runtimeMinutes',
          'releaseDate',
          'originalLanguage',
          'certificate',
          'trailerYoutubeKey',
          'cast',
          'popularity',
          'syncedAt',
        ),
      })
      .returning({ id: movies.id, tmdbId: movies.tmdbId });
    const movieId = new Map(movieRows.map((row) => [row.tmdbId, row.id]));

    await tx.delete(movieGenres).where(inArray(movieGenres.movieId, [...movieId.values()]));
    const links = mapped.flatMap((movie) =>
      movie.genres.map((genre) => ({ movieId: movieId.get(movie.tmdbId)!, genreId: genreId.get(genre.tmdbId)! })),
    );
    if (links.length) await tx.insert(movieGenres).values(links);
  });
}
