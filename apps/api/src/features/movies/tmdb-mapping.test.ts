import { describe, expect, it } from 'vitest';

import { tmdbMovieFixture } from '@/test/tmdb-movie';
import { mapTmdbMovie, pickCast, pickCertificate, pickReleaseDate, pickTrailerKey } from '@/features/movies/tmdb-mapping';

describe('pickCertificate', () => {
  it('uses the Indian theatrical certificate and writes U/A as UA', () => {
    expect(pickCertificate(tmdbMovieFixture())).toBe('UA 13+');
  });

  it('is empty when India has no certificate', () => {
    const movie = tmdbMovieFixture({ release_dates: { results: [] } });
    expect(pickCertificate(movie)).toBeNull();
  });
});

describe('pickReleaseDate', () => {
  it('uses the earliest Indian cinema release, not the premiere or the US date', () => {
    expect(pickReleaseDate(tmdbMovieFixture())).toBe('2026-11-20');
  });

  it('falls back to the main release date, or nothing', () => {
    expect(pickReleaseDate(tmdbMovieFixture({ release_dates: { results: [] } }))).toBe('2026-11-20');
    expect(pickReleaseDate(tmdbMovieFixture({ release_dates: { results: [] }, release_date: '' }))).toBeNull();
  });
});

describe('pickTrailerKey', () => {
  it('prefers an official YouTube trailer over fan trailers, teasers and other sites', () => {
    expect(pickTrailerKey(tmdbMovieFixture())).toBe('trailer-official');
  });

  it('uses a teaser when there is no trailer, and nothing for clips', () => {
    const teaserOnly = tmdbMovieFixture({
      videos: {
        results: [
          { key: 'clip', site: 'YouTube', type: 'Clip', official: true, published_at: '2026-10-01T00:00:00Z' },
          { key: 'teaser', site: 'YouTube', type: 'Teaser', official: false, published_at: '2026-10-01T00:00:00Z' },
        ],
      },
    });
    expect(pickTrailerKey(teaserOnly)).toBe('teaser');

    const clipsOnly = tmdbMovieFixture({
      videos: { results: [{ key: 'clip', site: 'YouTube', type: 'Clip', official: true, published_at: '2026' }] },
    });
    expect(pickTrailerKey(clipsOnly)).toBeNull();
  });
});

describe('pickCast', () => {
  it('keeps the top 10 in billing order', () => {
    const cast = pickCast(tmdbMovieFixture());
    expect(cast).toHaveLength(10);
    expect(cast[0]).toEqual({ name: 'Actor 13', character: 'Role 13', profilePath: '/actor-13.jpg' });
  });
});

describe('mapTmdbMovie', () => {
  it('maps every field we store', () => {
    expect(mapTmdbMovie(tmdbMovieFixture({ runtime: 0 }))).toMatchObject({
      tmdbId: 101,
      title: 'Test Movie',
      originalTitle: 'Test Movie Original',
      runtimeMinutes: null,
      releaseDate: '2026-11-20',
      certificate: 'UA 13+',
      trailerYoutubeKey: 'trailer-official',
      popularity: 88.5,
      genres: [
        { tmdbId: 28, name: 'Action' },
        { tmdbId: 18, name: 'Drama' },
      ],
    });
  });
});
