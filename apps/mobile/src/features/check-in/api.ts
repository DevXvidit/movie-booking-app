import { checkInResultSchema, type CheckInResult } from '@movie-booking/shared';

import { apiSend } from '@/api/client';

export function checkInTicket(code: string): Promise<CheckInResult> {
  return apiSend('POST', '/tickets/check-in', { code }, checkInResultSchema);
}
