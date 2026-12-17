import type { MovieListStatus } from '@movie-booking/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchMovie, fetchMovies, searchMovies } from '@/features/movies/api';
import { useCityStore } from '@/store/city';

const FIVE_MINUTES = 5 * 60 * 1000;

const movieKeys = {
  list: (status: MovieListStatus, city?: string) => ['movies', 'list', status, city ?? 'all'] as const,
  search: (text: string) => ['movies', 'search', text] as const,
  details: (id: string, city?: string) => ['movies', 'details', id, city ?? 'all'] as const,
};

export function useMovies(status: MovieListStatus) {
  const city = useCityStore((state) => state.slug) ?? undefined;
  return useQuery({
    queryKey: movieKeys.list(status, city),
    queryFn: () => fetchMovies(status, city),
    staleTime: FIVE_MINUTES,
  });
}

export function usePopularMovies() {
  return useQuery({
    queryKey: movieKeys.list('now_showing'),
    queryFn: () => fetchMovies('now_showing'),
    staleTime: FIVE_MINUTES,
  });
}

export function useMovieSearch(text: string) {
  return useQuery({
    queryKey: movieKeys.search(text),
    queryFn: () => searchMovies(text),
    placeholderData: keepPreviousData,
    staleTime: FIVE_MINUTES,
  });
}

export function useMovie(id: string) {
  const city = useCityStore((state) => state.slug) ?? undefined;
  return useQuery({
    queryKey: movieKeys.details(id, city),
    queryFn: () => fetchMovie(id, city),
    staleTime: FIVE_MINUTES,
  });
}
