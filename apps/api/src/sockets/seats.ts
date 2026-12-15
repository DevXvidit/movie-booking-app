import type { Server as HttpServer } from 'node:http';

import { seatEvents, showtimeIdParamsSchema } from '@movie-booking/shared';
import { Server } from 'socket.io';

import type { PublishSeats } from '@/features/seats/service';

const room = (showtimeId: string) => `showtime:${showtimeId}`;

export function createSeatSockets() {
  const io = new Server({ serveClient: false, transports: ['websocket'], maxHttpBufferSize: 10_000 });

  io.on('connection', (socket) => {
    let watching: string | null = null;
    socket.on(seatEvents.watch, (showtimeId: unknown) => {
      const parsed = showtimeIdParamsSchema.safeParse({ id: showtimeId });
      if (!parsed.success) return;
      if (watching) void socket.leave(watching);
      watching = room(parsed.data.id);
      void socket.join(watching);
    });
  });

  const publish: PublishSeats = (event) => {
    if (event.changes.length > 0) io.to(room(event.showtimeId)).emit(seatEvents.changed, event);
  };

  return {
    publish,
    attach: (server: HttpServer) => void io.attach(server),
    close: () => io.close(),
  };
}
