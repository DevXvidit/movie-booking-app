import {
  cityListSchema,
  showtimeDatesSchema,
  showtimeDetailsSchema,
  showtimeListSchema,
  type CinemaShowtimes,
  type City,
  type ShowtimeDetails,
} from '@movie-booking/shared';

import { apiGet } from '@/api/client';

export async function fetchCities(): Promise<City[]> {
  const { cities } = await apiGet('/cities', cityListSchema);
  return cities;
}

export async function fetchShowtimeDates(movieId: string, city: string): Promise<string[]> {
  const { dates } = await apiGet(
    `/movies/${encodeURIComponent(movieId)}/showtime-dates?city=${encodeURIComponent(city)}`,
    showtimeDatesSchema,
  );
  return dates;
}

export async function fetchShowtimes(movieId: string, city: string, date: string): Promise<CinemaShowtimes[]> {
  const { cinemas } = await apiGet(
    `/movies/${encodeURIComponent(movieId)}/showtimes?city=${encodeURIComponent(city)}&date=${encodeURIComponent(date)}`,
    showtimeListSchema,
  );
  return cinemas;
}

export function fetchShowtime(id: string): Promise<ShowtimeDetails> {
  return apiGet(`/showtimes/${encodeURIComponent(id)}`, showtimeDetailsSchema);
}
