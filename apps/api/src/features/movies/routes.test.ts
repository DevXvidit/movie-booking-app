import { movieDetailsSchema, movieListSchema, type MovieDetails, type MovieListStatus } from '@movie-booking/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { fakeDependencies } from '@/test/dependencies';

const MOVIE_ID = '3f0c8a52-5f4e-4a39-9a6b-1f2d3c4b5a69';

const movie: MovieDetails = {
  id: MOVIE_ID,
  title: 'Test Movie',
  originalTitle: 'Test Movie',
  posterPath: '/poster.jpg',
  backdropPath: null,
  releaseDate: '2026-11-20',
  runtimeMinutes: 142,
  originalLanguage: 'hi',
  certificate: 'UA 13+',
  genres: ['Action'],
  overview: 'A story.',
  trailerYoutubeKey: null,
  cast: [],
  isNowShowing: true,
};

function appWithMovies() {
  const asked: MovieListStatus[] = [];
  const app = createApp(
    fakeDependencies({
      movies: {
        list: async (status) => {
          asked.push(status);
          return [movie];
        },
        search: async () => [movie],
        get: async (id) => (id === MOVIE_ID ? movie : null),
      },
    }),
  );
  return { app, asked };
}

describe('GET /movies', () => {
  it('lists now showing by default', async () => {
    const { app, asked } = appWithMovies();
    const res = await request(app).get('/movies');

    expect(res.status).toBe(200);
    expect(movieListSchema.parse(res.body).movies).toHaveLength(1);
    expect(asked).toEqual(['now_showing']);
  });

  it('lists coming soon when asked', async () => {
    const { app, asked } = appWithMovies();
    await request(app).get('/movies?status=coming_soon');
    expect(asked).toEqual(['coming_soon']);
  });

  it('refuses an unknown status', async () => {
    const { app, asked } = appWithMovies();
    const res = await request(app).get('/movies?status=old');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('invalid_request');
    expect(asked).toEqual([]);
  });
});

describe('GET /movies/:id', () => {
  it('returns the movie details', async () => {
    const res = await request(appWithMovies().app).get(`/movies/${MOVIE_ID}`);

    expect(res.status).toBe(200);
    expect(movieDetailsSchema.parse(res.body)).toEqual(movie);
  });

  it('answers 404 for a movie that does not exist', async () => {
    const res = await request(appWithMovies().app).get('/movies/00000000-0000-4000-8000-000000000000');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: 'movie_not_found', message: 'This movie does not exist' } });
  });

  it('answers 400 for an id that is not a uuid', async () => {
    const res = await request(appWithMovies().app).get('/movies/42');
    expect(res.status).toBe(400);
  });
});
