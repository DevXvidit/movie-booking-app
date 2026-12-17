import { customerCityListSchema, type CustomerCity } from '@movie-booking/shared';

import { apiGet } from '@/api/client';

export async function fetchCities(): Promise<CustomerCity[]> {
  const { cities } = await apiGet('/cities', customerCityListSchema);
  return cities;
}
