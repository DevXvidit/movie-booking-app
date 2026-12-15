import { skipToken, useQuery } from '@tanstack/react-query';

import { fetchCities, fetchShowtime, fetchShowtimeDates, fetchShowtimes } from '@/features/showtimes/api';

const ONE_HOUR = 60 * 60 * 1000;
const THIRTY_SECONDS = 30 * 1000;

export function useCities() {
  return useQuery({ queryKey: ['cities'], queryFn: fetchCities, staleTime: ONE_HOUR });
}

export function useShowtimeDates(movieId: string, city: string | undefined) {
  return useQuery({
    queryKey: ['showtimes', 'dates', movieId, city],
    queryFn: city ? () => fetchShowtimeDates(movieId, city) : skipToken,
    staleTime: THIRTY_SECONDS,
  });
}

export function useShowtimes(movieId: string, city: string | undefined, date: string | undefined) {
  return useQuery({
    queryKey: ['showtimes', 'list', movieId, city, date],
    queryFn: city && date ? () => fetchShowtimes(movieId, city, date) : skipToken,
    staleTime: THIRTY_SECONDS,
  });
}

export function useShowtime(id: string) {
  return useQuery({
    queryKey: ['showtimes', 'details', id],
    queryFn: () => fetchShowtime(id),
    staleTime: THIRTY_SECONDS,
  });
}
