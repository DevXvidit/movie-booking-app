import { useQuery } from '@tanstack/react-query';

import { fetchHealth } from '@/features/server-status/api';

export function useServerHealth() {
  return useQuery({ queryKey: ['health'], queryFn: fetchHealth, retry: 1 });
}
