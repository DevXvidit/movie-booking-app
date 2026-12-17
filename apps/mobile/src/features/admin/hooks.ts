import { useQuery } from '@tanstack/react-query';

import { addPartner, fetchAdminPartners, reviewCinema, reviewPartner } from '@/features/admin/api';
import { useRefreshingMutation } from '@/hooks/use-refreshing-mutation';

export function useAdminPartners() {
  return useQuery({ queryKey: ['admin', 'partners'], queryFn: fetchAdminPartners });
}

export const useAddPartner = () => useRefreshingMutation(addPartner);
export const useReviewPartner = () => useRefreshingMutation(reviewPartner);
export const useReviewCinema = () => useRefreshingMutation(reviewCinema);
