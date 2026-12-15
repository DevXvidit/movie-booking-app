import { seatEvents, seatsChangedSchema, type SeatMap, type SeatsChanged } from '@movie-booking/shared';
import { io } from 'socket.io-client';

import { apiUrl } from '@/api/client';

type SeatListener = {
  onConnect: () => void;
  onChange: (event: SeatsChanged) => void;
};

export function watchSeats(showtimeId: string, { onConnect, onChange }: SeatListener): () => void {
  const socket = io(apiUrl, { transports: ['websocket'], forceNew: true });
  socket.on('connect', () => {
    socket.emit(seatEvents.watch, showtimeId);
    onConnect();
  });
  socket.on(seatEvents.changed, (payload: unknown) => {
    const event = seatsChangedSchema.safeParse(payload);
    if (event.success && event.data.showtimeId === showtimeId) onChange(event.data);
  });
  return () => {
    socket.disconnect();
  };
}

export function applySeatChanges(map: SeatMap, { changes }: SeatsChanged): SeatMap {
  const changed = new Map(changes.map(({ seatId, availability }) => [seatId, availability]));
  return {
    ...map,
    seats: map.seats.map((seat) => {
      const availability = changed.get(seat.id);
      return availability && availability !== seat.availability ? { ...seat, availability } : seat;
    }),
  };
}
