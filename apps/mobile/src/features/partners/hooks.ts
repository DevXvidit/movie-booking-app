import type { InviteBody } from '@movie-booking/shared';
import { useQuery } from '@tanstack/react-query';

import {
  changeMemberRole,
  fetchPartner,
  fetchPartnerCities,
  inviteMember,
  removeMember,
} from '@/features/partners/api';
import { useRefreshingMutation } from '@/hooks/use-refreshing-mutation';

export function usePartner(id: string) {
  return useQuery({ queryKey: ['partners', id], queryFn: () => fetchPartner(id) });
}

export function usePartnerCities() {
  return useQuery({ queryKey: ['partners', 'cities'], queryFn: fetchPartnerCities });
}

export const useInviteMember = (partnerId: string) =>
  useRefreshingMutation((body: InviteBody) => inviteMember(partnerId, body));

export const useChangeMemberRole = (partnerId: string, memberId: string) =>
  useRefreshingMutation((role: InviteBody['role']) => changeMemberRole(partnerId, memberId, role));

export const useRemoveMember = (partnerId: string, memberId: string) =>
  useRefreshingMutation(() => removeMember(partnerId, memberId));
