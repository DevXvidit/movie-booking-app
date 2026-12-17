import {
  cinemaDaySchema,
  createdSchema,
  type CinemaDay,
  type Created,
  type ScreenInput,
  type ShowInput,
} from '@movie-booking/shared';

import { apiGet, apiSend } from '@/api/client';

const cinemaPath = (id: string) => `/cinemas/${encodeURIComponent(id)}`;

export function fetchCinemaDay(cinemaId: string, date?: string): Promise<CinemaDay> {
  return apiGet(`${cinemaPath(cinemaId)}/day${date ? `?date=${encodeURIComponent(date)}` : ''}`, cinemaDaySchema);
}

export function addScreen(cinemaId: string, body: ScreenInput): Promise<Created> {
  return apiSend('POST', `${cinemaPath(cinemaId)}/screens`, body, createdSchema);
}

export function addShow(cinemaId: string, body: ShowInput): Promise<Created> {
  return apiSend('POST', `${cinemaPath(cinemaId)}/showtimes`, body, createdSchema);
}
