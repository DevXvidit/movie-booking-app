import { seatHoldSchema, type CurrentUser, type SeatHold } from '@movie-booking/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { AppError } from '@/lib/app-error';
import { fakeDependencies } from '@/test/dependencies';

const SHOW_ID = '8b1d7c34-2a6e-4f0b-8c5d-7e9f1a2b3c4d';
const HOLD_ID = '5c2e9d18-7b3f-4d6a-9e1c-2f4a6b8c0d1e';
const seatId = (index: number) => `3f0c8a52-5f4e-4a39-9a6b-1f2d3c4b5a${String(index).padStart(2, '0')}`;

const user: CurrentUser = {
  id: '3f0c8a52-5f4e-4a39-9a6b-1f2d3c4b5a69',
  email: 'riya@example.com',
  name: 'Riya',
  platformRole: 'customer',
  memberships: [],
};

const hold: SeatHold = {
  id: HOLD_ID,
  showtimeId: SHOW_ID,
  secondsLeft: 480,
  currency: 'INR',
  subtotalMinor: 20000,
  convenienceFeeMinor: 2000,
  totalMinor: 22000,
  seats: [{ id: seatId(1), label: 'F12', seatType: 'regular', priceMinor: 20000 }],
};

function appWithSeats(holdSeats: () => Promise<SeatHold> = async () => hold) {
  const calls: unknown[][] = [];
  const base = fakeDependencies();
  const app = createApp({
    ...base,
    auth: { ...base.auth, userFromToken: async (token) => (token === 'good' ? user : null) },
    seats: {
      ...base.seats,
      hold: (...args) => {
        calls.push(args);
        return holdSeats();
      },
      release: async (...args) => void calls.push(args),
    },
  });
  const post = (body: object) =>
    request(app).post(`/showtimes/${SHOW_ID}/hold`).set('Authorization', 'Bearer good').send(body);
  return { app, calls, post };
}

describe('seat holds', () => {
  it('needs a login', async () => {
    const { app, calls } = appWithSeats();
    const res = await request(app).post(`/showtimes/${SHOW_ID}/hold`).send({ seatIds: [seatId(1)] });
    expect(res.status).toBe(401);
    expect(calls).toEqual([]);
  });

  it('holds seats for the logged-in user', async () => {
    const { post, calls } = appWithSeats();
    const res = await post({ seatIds: [seatId(1)], userId: 'someone-else' });
    expect(res.status).toBe(201);
    expect(seatHoldSchema.parse(res.body)).toEqual(hold);
    expect(calls).toEqual([[user.id, SHOW_ID, [seatId(1)]]]);
  });

  it.each([
    ['no seats', []],
    ['more than 10 seats', Array.from({ length: 11 }, (_, index) => seatId(index))],
    ['the same seat twice', [seatId(1), seatId(1)]],
    ['something that is not a seat id', ['F12']],
  ])('refuses %s', async (_name, seatIds) => {
    const { post, calls } = appWithSeats();
    expect((await post({ seatIds })).status).toBe(400);
    expect(calls).toEqual([]);
  });

  it('answers 409 when a seat was just taken', async () => {
    const { post } = appWithSeats(async () => {
      throw new AppError(409, 'seats_taken', 'Someone just took one of these seats');
    });
    const res = await post({ seatIds: [seatId(1)] });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('seats_taken');
  });

  it('releases a hold as its own user', async () => {
    const { app, calls } = appWithSeats();
    const res = await request(app).delete(`/holds/${HOLD_ID}`).set('Authorization', 'Bearer good');
    expect(res.status).toBe(204);
    expect(calls).toEqual([[user.id, HOLD_ID]]);
  });

  it('answers 404 for the seats of a show that is not available', async () => {
    expect((await request(appWithSeats().app).get(`/showtimes/${SHOW_ID}/seats`)).status).toBe(404);
  });
});
