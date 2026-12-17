import type { CinemaInput, PartnerStatusBody } from '@movie-booking/shared';
import { useQuery } from '@tanstack/react-query';

import { addCinema, addPartner, fetchAdminPartners, setPartnerStatus } from '@/features/admin/api';
import { useRefreshingMutation } from '@/hooks/use-refreshing-mutation';

export function useAdminPartners() {
  return useQuery({ queryKey: ['admin', 'partners'], queryFn: fetchAdminPartners });
}

export const useAddPartner = () => useRefreshingMutation(addPartner);

export const useAddCinema = (partnerId: string) =>
  useRefreshingMutation((body: CinemaInput) => addCinema(partnerId, body));

export const useSetPartnerStatus = (partnerId: string) =>
  useRefreshingMutation((body: PartnerStatusBody) => setPartnerStatus(partnerId, body));
