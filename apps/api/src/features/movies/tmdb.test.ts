import { describe, expect, it } from 'vitest';

import { createTmdbClient } from '@/features/movies/tmdb';
import { tmdbMovieFixture } from '@/test/tmdb-movie';
import { AppError } from '@/lib/app-error';

function fakeFetch(status: number, body: unknown) {
  const calls: { url: URL; headers: Headers }[] = [];
  const fetchImpl: typeof fetch = async (input, init) => {
    calls.push({ url: new URL(String(input)), headers: new Headers(init?.headers) });
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };
  return { fetchImpl, calls };
}

describe('createTmdbClient', () => {
  it('asks for Indian releases in a date window, with the token', async () => {
    const { fetchImpl, calls } = fakeFetch(200, { page: 1, total_pages: 3, results: [{ id: 7 }, { id: 9 }] });
    const result = await createTmdbClient('secret-token', fetchImpl).discoverIds({
      from: '2026-11-01',
      to: '2026-12-15',
      page: 2,
    });

    expect(result).toEqual({ ids: [7, 9], totalPages: 3 });
    const { url, headers } = calls[0]!;
    expect(url.pathname).toBe('/3/discover/movie');
    expect(url.searchParams.get('region')).toBe('IN');
    expect(url.searchParams.get('release_date.gte')).toBe('2026-11-01');
    expect(url.searchParams.get('include_adult')).toBe('false');
    expect(url.searchParams.get('page')).toBe('2');
    expect(headers.get('Authorization')).toBe('Bearer secret-token');
  });

  it('loads a movie with credits, videos and release dates in one call', async () => {
    const { fetchImpl, calls } = fakeFetch(200, tmdbMovieFixture());
    const movie = await createTmdbClient('t', fetchImpl).movie(101);

    expect(movie.title).toBe('Test Movie');
    expect(calls[0]!.url.searchParams.get('append_to_response')).toBe('credits,videos,release_dates');
  });

  it('turns a TMDB error into a 502 AppError', async () => {
    const { fetchImpl } = fakeFetch(401, { status_message: 'Invalid API key' });
    await expect(createTmdbClient('bad', fetchImpl).movie(1)).rejects.toMatchObject({
      constructor: AppError,
      status: 502,
      code: 'tmdb_failed',
    });
  });
});
