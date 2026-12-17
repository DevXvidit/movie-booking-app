import { z } from 'zod';

import { citySlugSchema } from './showtimes';

const movieListStatuses = ['now_showing', 'coming_soon'] as const;

export const movieListQuerySchema = z.object({
  status: z.enum(movieListStatuses).default('now_showing'),
  city: citySlugSchema.optional(),
});

export const movieDetailsQuerySchema = movieListQuerySchema.pick({ city: true });

export const movieIdParamsSchema = z.object({
  id: z.uuid(),
});

const castMemberSchema = z.object({
  name: z.string(),
  character: z.string(),
  profilePath: z.string().nullable(),
});

const movieSummarySchema = z.object({
  id: z.uuid(),
  title: z.string(),
  posterPath: z.string().nullable(),
  releaseDate: z.iso.date().nullable(),
  runtimeMinutes: z.number().int().nullable(),
  originalLanguage: z.string(),
  certificate: z.string().nullable(),
  genres: z.array(z.string()),
});

export const movieListSchema = z.object({
  movies: z.array(movieSummarySchema),
});

export const movieDetailsSchema = movieSummarySchema.extend({
  originalTitle: z.string(),
  overview: z.string(),
  backdropPath: z.string().nullable(),
  trailerYoutubeKey: z.string().nullable(),
  cast: z.array(castMemberSchema),
  isNowShowing: z.boolean(),
});

export type MovieListStatus = (typeof movieListStatuses)[number];
export type CastMember = z.infer<typeof castMemberSchema>;
export type MovieSummary = z.infer<typeof movieSummarySchema>;
export type MovieList = z.infer<typeof movieListSchema>;
export type MovieDetails = z.infer<typeof movieDetailsSchema>;

export type TmdbImageSize = 'w92' | 'w185' | 'w342' | 'w500' | 'w780' | 'original';

export function tmdbImageUrl(path: string | null, size: TmdbImageSize): string | null {
  return path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
}
