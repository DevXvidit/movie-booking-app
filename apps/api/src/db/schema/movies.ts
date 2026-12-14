import type { CastMember } from '@movie-booking/shared';
import { date, index, integer, jsonb, pgTable, primaryKey, real, smallint, text, uuid } from 'drizzle-orm/pg-core';

import { createdAt, id, instant, updatedAt } from './columns';

export const movies = pgTable(
  'movies',
  {
    id: id(),
    tmdbId: integer().notNull().unique(),
    title: text().notNull(),
    originalTitle: text().notNull(),
    overview: text().notNull().default(''),
    posterPath: text(),
    backdropPath: text(),
    runtimeMinutes: smallint(),
    releaseDate: date({ mode: 'string' }),
    originalLanguage: text().notNull(),
    certificate: text(),
    trailerYoutubeKey: text(),
    cast: jsonb().$type<CastMember[]>().notNull().default([]),
    popularity: real().notNull().default(0),
    syncedAt: instant().notNull().defaultNow(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [index('movies_release_date').on(t.releaseDate)],
);

export const genres = pgTable('genres', {
  id: id(),
  tmdbId: integer().notNull().unique(),
  name: text().notNull(),
});

export const movieGenres = pgTable(
  'movie_genres',
  {
    movieId: uuid()
      .notNull()
      .references(() => movies.id, { onDelete: 'cascade' }),
    genreId: uuid()
      .notNull()
      .references(() => genres.id, { onDelete: 'cascade' }),
  },
  (t) => [primaryKey({ columns: [t.movieId, t.genreId] })],
);
