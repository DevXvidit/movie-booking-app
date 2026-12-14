import {
  movieDetailsSchema,
  movieListSchema,
  type MovieDetails,
  type MovieListStatus,
  type MovieSummary,
} from '@movie-booking/shared';

import { apiGet } from '@/api/client';

export async function fetchMovies(status: MovieListStatus): Promise<MovieSummary[]> {
  const { movies } = await apiGet(`/movies?status=${status}`, movieListSchema);
  return movies;
}

export function fetchMovie(id: string): Promise<MovieDetails> {
  return apiGet(`/movies/${encodeURIComponent(id)}`, movieDetailsSchema);
}
