import type { ScreenInput, ShowInput } from '@movie-booking/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { addScreen, addShow, fetchCinemaDay } from '@/features/venues/api';
import { useRefreshingMutation } from '@/hooks/use-refreshing-mutation';

export function useCinemaDay(cinemaId: string, date?: string) {
  return useQuery({
    queryKey: ['partners', 'day', cinemaId, date ?? 'today'],
    queryFn: () => fetchCinemaDay(cinemaId, date),
    placeholderData: keepPreviousData,
  });
}

export const useAddScreen = (cinemaId: string) =>
  useRefreshingMutation((body: ScreenInput) => addScreen(cinemaId, body));

export const useAddShow = (cinemaId: string) => useRefreshingMutation((body: ShowInput) => addShow(cinemaId, body));
