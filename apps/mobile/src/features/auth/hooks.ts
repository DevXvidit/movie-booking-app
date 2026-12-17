import type { CurrentUser } from '@movie-booking/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchMe, login, logout, sendLoginCode, updateName } from '@/features/auth/api';
import { useSessionStore } from '@/store/session';

const FIVE_MINUTES = 5 * 60 * 1000;
const ME = ['me'] as const;

export function useCurrentUser() {
  const isLoggedIn = useSessionStore((state) => state.token !== null);
  const query = useQuery({ queryKey: ME, queryFn: fetchMe, enabled: isLoggedIn, staleTime: FIVE_MINUTES });
  return { ...query, isLoggedIn };
}

export function useSendLoginCode() {
  return useMutation({ mutationFn: sendLoginCode });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: login,
    onSuccess: ({ token, user }) => {
      queryClient.setQueryData<CurrentUser>(ME, user);
      useSessionStore.getState().start(token);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logout,
    onSettled: () => {
      useSessionStore.getState().end();
      queryClient.removeQueries({ queryKey: ME });
      queryClient.removeQueries({ queryKey: ['seats', 'hold'] });
      queryClient.removeQueries({ queryKey: ['bookings'] });
      queryClient.removeQueries({ queryKey: ['partners'] });
      queryClient.removeQueries({ queryKey: ['admin'] });
    },
  });
}

export function useUpdateName() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateName,
    onSuccess: (user) => queryClient.setQueryData<CurrentUser>(ME, user),
  });
}
