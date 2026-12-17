import type { ScreenInput, ScreenUpdate, ShowInput } from '@movie-booking/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';

import {
  addScreen,
  addShow,
  fetchCinemaDay,
  fetchScreen,
  removeScreen,
  removeShow,
  updateScreen,
} from '@/features/venues/api';
import { useRefreshingMutation } from '@/hooks/use-refreshing-mutation';

export function useCinemaDay(cinemaId: string, date?: string) {
  return useQuery({
    queryKey: ['partners', 'day', cinemaId, date ?? 'today'],
    queryFn: () => fetchCinemaDay(cinemaId, date),
    placeholderData: keepPreviousData,
  });
}

export function useScreen(cinemaId: string, screenId: string) {
  return useQuery({
    queryKey: ['partners', 'screen', cinemaId, screenId],
    queryFn: () => fetchScreen(cinemaId, screenId),
  });
}

export const useAddScreen = (cinemaId: string) =>
  useRefreshingMutation((body: ScreenInput) => addScreen(cinemaId, body));

export const useAddShow = (cinemaId: string) => useRefreshingMutation((body: ShowInput) => addShow(cinemaId, body));

export const useUpdateScreen = (cinemaId: string, screenId: string) =>
  useRefreshingMutation((body: ScreenUpdate) => updateScreen(cinemaId, screenId, body));

export const useRemoveScreen = (cinemaId: string, screenId: string) =>
  useRefreshingMutation<void, void>(() => removeScreen(cinemaId, screenId));

export const useRemoveShow = (cinemaId: string) =>
  useRefreshingMutation((showtimeId: string) => removeShow(cinemaId, showtimeId));
