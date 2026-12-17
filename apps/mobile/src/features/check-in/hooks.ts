import { useMutation } from '@tanstack/react-query';

import { checkInTicket } from '@/features/check-in/api';

export function useCheckIn() {
  return useMutation({ mutationFn: checkInTicket });
}
