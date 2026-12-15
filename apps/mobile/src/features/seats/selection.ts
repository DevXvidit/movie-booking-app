import { MAX_SEATS_PER_BOOKING, type MapSeat, type ShowtimeDetails } from '@movie-booking/shared';

export function toggleSeat(selected: string[], seatId: string): string[] {
  if (selected.includes(seatId)) return selected.filter((id) => id !== seatId);
  return selected.length < MAX_SEATS_PER_BOOKING ? [...selected, seatId] : selected;
}

export function sameSeats(first: string[], second: string[]): boolean {
  return first.length === second.length && first.every((id) => second.includes(id));
}

export function selectionTotal(seats: MapSeat[], selected: string[], prices: ShowtimeDetails['prices']): number {
  const priceOf = new Map(prices.map(({ seatType, priceMinor }) => [seatType, priceMinor]));
  return seats
    .filter((seat) => selected.includes(seat.id))
    .reduce((total, seat) => total + (priceOf.get(seat.seatType) ?? 0), 0);
}
