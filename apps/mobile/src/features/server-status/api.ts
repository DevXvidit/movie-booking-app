import { healthSchema, type Health } from '@movie-booking/shared';

import { apiGet } from '@/api/client';

export function fetchHealth(): Promise<Health> {
  return apiGet('/health', healthSchema, [503]);
}
