import {
  cinemaDaySchema,
  createdSchema,
  screenDetailsSchema,
  type CinemaDay,
  type Created,
  type ScreenDetails,
  type ScreenInput,
  type ScreenUpdate,
  type ShowInput,
} from '@movie-booking/shared';

import { apiCommand, apiGet, apiSend } from '@/api/client';

const cinemaPath = (id: string) => `/cinemas/${encodeURIComponent(id)}`;

export function fetchCinemaDay(cinemaId: string, date?: string): Promise<CinemaDay> {
  return apiGet(`${cinemaPath(cinemaId)}/day${date ? `?date=${encodeURIComponent(date)}` : ''}`, cinemaDaySchema);
}

export function addScreen(cinemaId: string, body: ScreenInput): Promise<Created> {
  return apiSend('POST', `${cinemaPath(cinemaId)}/screens`, body, createdSchema);
}

const screenPath = (cinemaId: string, screenId: string) =>
  `${cinemaPath(cinemaId)}/screens/${encodeURIComponent(screenId)}`;

export function fetchScreen(cinemaId: string, screenId: string): Promise<ScreenDetails> {
  return apiGet(screenPath(cinemaId, screenId), screenDetailsSchema);
}

export function updateScreen(cinemaId: string, screenId: string, body: ScreenUpdate): Promise<void> {
  return apiCommand('PATCH', screenPath(cinemaId, screenId), body);
}

export function removeScreen(cinemaId: string, screenId: string): Promise<void> {
  return apiCommand('DELETE', screenPath(cinemaId, screenId));
}

export function removeShow(cinemaId: string, showtimeId: string): Promise<void> {
  return apiCommand('DELETE', `${cinemaPath(cinemaId)}/showtimes/${encodeURIComponent(showtimeId)}`);
}

export function addShow(cinemaId: string, body: ShowInput): Promise<Created> {
  return apiSend('POST', `${cinemaPath(cinemaId)}/showtimes`, body, createdSchema);
}
