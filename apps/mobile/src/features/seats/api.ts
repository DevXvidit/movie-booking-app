import { currentHoldSchema, seatHoldSchema, seatMapSchema, type SeatHold, type SeatMap } from '@movie-booking/shared';

import { apiCommand, apiGet, apiSend } from '@/api/client';

export type HeldSeats = SeatHold & { endsAt: number };

function withDeadline(hold: SeatHold): HeldSeats {
  return { ...hold, endsAt: Date.now() + hold.secondsLeft * 1000 };
}

const showtimePath = (showtimeId: string) => `/showtimes/${encodeURIComponent(showtimeId)}`;

export function fetchSeatMap(showtimeId: string): Promise<SeatMap> {
  return apiGet(`${showtimePath(showtimeId)}/seats`, seatMapSchema);
}

export async function fetchCurrentHold(showtimeId: string): Promise<HeldSeats | null> {
  const { hold } = await apiGet(`${showtimePath(showtimeId)}/hold`, currentHoldSchema);
  return hold ? withDeadline(hold) : null;
}

export async function holdSeats(showtimeId: string, seatIds: string[]): Promise<HeldSeats> {
  return withDeadline(await apiSend('POST', `${showtimePath(showtimeId)}/hold`, { seatIds }, seatHoldSchema));
}

export function releaseHold(holdId: string): Promise<void> {
  return apiCommand('DELETE', `/holds/${encodeURIComponent(holdId)}`);
}
