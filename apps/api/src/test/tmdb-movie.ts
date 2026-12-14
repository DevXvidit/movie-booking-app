import type { TmdbMovie } from '@/features/movies/tmdb';

export function tmdbMovieFixture(overrides: Partial<TmdbMovie> = {}): TmdbMovie {
  return {
    id: 101,
    title: 'Test Movie',
    original_title: 'Test Movie Original',
    overview: 'A story.',
    poster_path: '/poster.jpg',
    backdrop_path: '/backdrop.jpg',
    runtime: 142,
    release_date: '2026-11-20',
    original_language: 'hi',
    popularity: 88.5,
    genres: [
      { id: 28, name: 'Action' },
      { id: 18, name: 'Drama' },
    ],
    credits: {
      cast: Array.from({ length: 14 }, (_, index) => ({
        name: `Actor ${index}`,
        character: index === 1 ? null : `Role ${index}`,
        profile_path: index === 0 ? null : `/actor-${index}.jpg`,
        order: 13 - index,
      })),
    },
    videos: {
      results: [
        { key: 'teaser-official', site: 'YouTube', type: 'Teaser', official: true, published_at: '2026-10-01T00:00:00Z' },
        { key: 'trailer-fan', site: 'YouTube', type: 'Trailer', official: false, published_at: '2026-10-05T00:00:00Z' },
        { key: 'trailer-official', site: 'YouTube', type: 'Trailer', official: true, published_at: '2026-09-01T00:00:00Z' },
        { key: 'vimeo-trailer', site: 'Vimeo', type: 'Trailer', official: true, published_at: '2026-10-09T00:00:00Z' },
      ],
    },
    release_dates: {
      results: [
        { iso_3166_1: 'US', release_dates: [{ certification: 'PG-13', release_date: '2026-11-14T00:00:00.000Z', type: 3 }] },
        {
          iso_3166_1: 'IN',
          release_dates: [
            { certification: '', release_date: '2026-11-18T00:00:00.000Z', type: 1 },
            { certification: 'U/A 13+', release_date: '2026-11-21T00:00:00.000Z', type: 3 },
            { certification: '', release_date: '2026-11-20T00:00:00.000Z', type: 2 },
          ],
        },
      ],
    },
    ...overrides,
  };
}
