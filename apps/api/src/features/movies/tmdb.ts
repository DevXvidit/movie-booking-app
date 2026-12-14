import { z } from 'zod';

import { AppError } from '@/lib/app-error';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

const discoverPageSchema = z.object({
  page: z.number(),
  total_pages: z.number(),
  results: z.array(z.object({ id: z.number().int() })),
});

const releaseDateSchema = z.object({
  certification: z.string(),
  release_date: z.string(),
  type: z.number().int(),
});

const tmdbMovieSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  original_title: z.string(),
  overview: z.string().nullable().default(''),
  poster_path: z.string().nullable(),
  backdrop_path: z.string().nullable(),
  runtime: z.number().int().nullable(),
  release_date: z.string().nullable().default(''),
  original_language: z.string(),
  popularity: z.number(),
  genres: z.array(z.object({ id: z.number().int(), name: z.string() })),
  credits: z.object({
    cast: z.array(
      z.object({
        name: z.string(),
        character: z.string().nullable().default(''),
        profile_path: z.string().nullable(),
        order: z.number().int(),
      }),
    ),
  }),
  videos: z.object({
    results: z.array(
      z.object({
        key: z.string(),
        site: z.string(),
        type: z.string(),
        official: z.boolean(),
        published_at: z.string(),
      }),
    ),
  }),
  release_dates: z.object({
    results: z.array(z.object({ iso_3166_1: z.string(), release_dates: z.array(releaseDateSchema) })),
  }),
});

export type TmdbMovie = z.infer<typeof tmdbMovieSchema>;

type DiscoverWindow = { from: string; to: string; page: number };

export type TmdbClient = {
  discoverIds: (window: DiscoverWindow) => Promise<{ ids: number[]; totalPages: number }>;
  movie: (tmdbId: number) => Promise<TmdbMovie>;
};

export const TMDB_REGION = 'IN';

export const TMDB_TIME_ZONE = 'Asia/Kolkata';

const INDIAN_MARKET_LANGUAGES = 'hi|en|ta|te|ml|kn|mr|bn|pa|gu';

export function createTmdbClient(token: string, fetchImpl: typeof fetch = fetch): TmdbClient {
  async function get<T>(path: string, params: Record<string, string>, schema: z.ZodType<T>): Promise<T> {
    const url = `${TMDB_BASE_URL}${path}?${new URLSearchParams(params)}`;
    const response = await fetchImpl(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new AppError(502, 'tmdb_failed', `TMDB answered ${response.status} for ${path}`);
    return schema.parse(await response.json());
  }

  return {
    async discoverIds({ from, to, page }) {
      const data = await get(
        '/discover/movie',
        {
          region: TMDB_REGION,
          language: 'en-IN',
          include_adult: 'false',
          include_video: 'false',
          sort_by: 'popularity.desc',
          with_release_type: '2|3',
          with_original_language: INDIAN_MARKET_LANGUAGES,
          'release_date.gte': from,
          'release_date.lte': to,
          'with_runtime.gte': '60',
          page: String(page),
        },
        discoverPageSchema,
      );
      return { ids: data.results.map((movie) => movie.id), totalPages: data.total_pages };
    },
    movie(tmdbId) {
      return get(
        `/movie/${tmdbId}`,
        { language: 'en-IN', append_to_response: 'credits,videos,release_dates' },
        tmdbMovieSchema,
      );
    },
  };
}
