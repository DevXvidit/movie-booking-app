import type { SeatMap } from '@movie-booking/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { fetchCurrentHold, fetchSeatMap, holdSeats, releaseHold, type HeldSeats } from '@/features/seats/api';
import { applySeatChanges, watchSeats } from '@/features/seats/live';
import { useSessionStore } from '@/store/session';

const seatMapKey = (showtimeId: string) => ['seats', 'map', showtimeId] as const;
const holdKey = (showtimeId: string) => ['seats', 'hold', showtimeId] as const;

export function useSeatMap(showtimeId: string) {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: seatMapKey(showtimeId), queryFn: () => fetchSeatMap(showtimeId) });

  useEffect(
    () =>
      watchSeats(showtimeId, {
        onConnect: () => void queryClient.invalidateQueries({ queryKey: seatMapKey(showtimeId) }),
        onChange: (event) =>
          queryClient.setQueryData<SeatMap>(seatMapKey(showtimeId), (map) => map && applySeatChanges(map, event)),
      }),
    [showtimeId, queryClient],
  );

  return query;
}

export function useCurrentHold(showtimeId: string) {
  const isLoggedIn = useSessionStore((state) => state.token !== null);
  return useQuery({
    queryKey: holdKey(showtimeId),
    queryFn: () => fetchCurrentHold(showtimeId),
    enabled: isLoggedIn,
  });
}

export function useHoldSeats(showtimeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (seatIds: string[]) => holdSeats(showtimeId, seatIds),
    onSuccess: async (hold) => {
      await queryClient.cancelQueries({ queryKey: holdKey(showtimeId) });
      queryClient.setQueryData<HeldSeats | null>(holdKey(showtimeId), hold);
    },
    onError: () => queryClient.invalidateQueries({ queryKey: seatMapKey(showtimeId) }),
  });
}

export function useReleaseHold(showtimeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: releaseHold,
    onSuccess: () => {
      queryClient.setQueryData<HeldSeats | null>(holdKey(showtimeId), null);
      void queryClient.invalidateQueries({ queryKey: seatMapKey(showtimeId) });
    },
  });
}

export function useSecondsLeft(endsAt: number | undefined): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (endsAt === undefined) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [endsAt]);

  return endsAt === undefined ? 0 : Math.max(0, Math.ceil((endsAt - now) / 1000));
}
