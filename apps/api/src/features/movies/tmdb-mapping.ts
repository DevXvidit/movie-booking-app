import type { CastMember } from '@movie-booking/shared';

import { TMDB_REGION, type TmdbMovie } from '@/features/movies/tmdb';

const THEATRICAL_TYPES = new Set([2, 3]);
const CAST_LIMIT = 10;

export type MappedMovie = {
  tmdbId: number;
  title: string;
  originalTitle: string;
  overview: string;
  posterPath: string | null;
  backdropPath: string | null;
  runtimeMinutes: number | null;
  releaseDate: string | null;
  originalLanguage: string;
  certificate: string | null;
  trailerYoutubeKey: string | null;
  cast: CastMember[];
  popularity: number;
  genres: { tmdbId: number; name: string }[];
};

function regionalReleases(movie: TmdbMovie) {
  return movie.release_dates.results.find((entry) => entry.iso_3166_1 === TMDB_REGION)?.release_dates ?? [];
}

export function pickCertificate(movie: TmdbMovie): string | null {
  const releases = regionalReleases(movie).filter((release) => release.certification.trim() !== '');
  const theatrical = releases.find((release) => release.type === 3) ?? releases[0];
  return theatrical ? theatrical.certification.trim().replace(/^U\/A/, 'UA') : null;
}

export function pickReleaseDate(movie: TmdbMovie): string | null {
  const theatrical = regionalReleases(movie)
    .filter((release) => THEATRICAL_TYPES.has(release.type))
    .map((release) => release.release_date.slice(0, 10))
    .sort();
  if (theatrical[0]) return theatrical[0];
  return movie.release_date ? movie.release_date.slice(0, 10) : null;
}

export function pickTrailerKey(movie: TmdbMovie): string | null {
  const youtube = movie.videos.results
    .filter((video) => video.site === 'YouTube')
    .sort((a, b) => b.published_at.localeCompare(a.published_at));
  const rank = (video: (typeof youtube)[number]) =>
    (video.type === 'Trailer' ? 0 : video.type === 'Teaser' ? 2 : 4) + (video.official ? 0 : 1);
  const best = [...youtube].sort((a, b) => rank(a) - rank(b))[0];
  return best && rank(best) < 4 ? best.key : null;
}

export function pickCast(movie: TmdbMovie): CastMember[] {
  return [...movie.credits.cast]
    .sort((a, b) => a.order - b.order)
    .slice(0, CAST_LIMIT)
    .map((person) => ({ name: person.name, character: person.character ?? '', profilePath: person.profile_path }));
}

export function mapTmdbMovie(movie: TmdbMovie): MappedMovie {
  return {
    tmdbId: movie.id,
    title: movie.title,
    originalTitle: movie.original_title,
    overview: movie.overview ?? '',
    posterPath: movie.poster_path,
    backdropPath: movie.backdrop_path,
    runtimeMinutes: movie.runtime ? movie.runtime : null,
    releaseDate: pickReleaseDate(movie),
    originalLanguage: movie.original_language,
    certificate: pickCertificate(movie),
    trailerYoutubeKey: pickTrailerKey(movie),
    cast: pickCast(movie),
    popularity: movie.popularity,
    genres: movie.genres.map((genre) => ({ tmdbId: genre.id, name: genre.name })),
  };
}
