import type { MovieListStatus } from '@movie-booking/shared';
import { useQuery } from '@tanstack/react-query';

import { fetchMovie, fetchMovies } from '@/features/movies/api';

const FIVE_MINUTES = 5 * 60 * 1000;

const movieKeys = {
  list: (status: MovieListStatus) => ['movies', 'list', status] as const,
  details: (id: string) => ['movies', 'details', id] as const,
};

export function useMovies(status: MovieListStatus) {
  return useQuery({ queryKey: movieKeys.list(status), queryFn: () => fetchMovies(status), staleTime: FIVE_MINUTES });
}

export function useMovie(id: string) {
  return useQuery({ queryKey: movieKeys.details(id), queryFn: () => fetchMovie(id), staleTime: FIVE_MINUTES });
}
