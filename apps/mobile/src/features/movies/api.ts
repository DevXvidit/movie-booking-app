import {
  movieDetailsSchema,
  movieListSchema,
  type MovieDetails,
  type MovieListStatus,
  type MovieSummary,
} from '@movie-booking/shared';

import { apiGet } from '@/api/client';

export async function fetchMovies(status: MovieListStatus, city?: string): Promise<MovieSummary[]> {
  const { movies } = await apiGet(
    `/movies?status=${status}${city ? `&city=${encodeURIComponent(city)}` : ''}`,
    movieListSchema,
  );
  return movies;
}

export async function searchMovies(text: string): Promise<MovieSummary[]> {
  const { movies } = await apiGet(`/movies/search?q=${encodeURIComponent(text)}`, movieListSchema);
  return movies;
}

export function fetchMovie(id: string, city?: string): Promise<MovieDetails> {
  return apiGet(`/movies/${encodeURIComponent(id)}${city ? `?city=${encodeURIComponent(city)}` : ''}`, movieDetailsSchema);
}
