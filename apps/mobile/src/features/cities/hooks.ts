import { useQuery } from '@tanstack/react-query';

import { fetchCities } from '@/features/cities/api';
import { useCityStore } from '@/store/city';

const ONE_HOUR = 60 * 60 * 1000;

export function useCities() {
  return useQuery({ queryKey: ['cities'], queryFn: fetchCities, staleTime: ONE_HOUR });
}

export function useChosenCity() {
  const slug = useCityStore((state) => state.slug);
  const { data } = useCities();
  return data?.find((city) => city.slug === slug) ?? null;
}
