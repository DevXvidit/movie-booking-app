import type { CurrentUser } from '@movie-booking/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { cancelDeadline } from '@/features/bookings/read';
import { AppError } from '@/lib/app-error';
import { fakeDependencies } from '@/test/dependencies';

const BOOKING_ID = '5c2e9d18-7b3f-4d6a-9e1c-2f4a6b8c0d1e';

const user: CurrentUser = {
  id: '3f0c8a52-5f4e-4a39-9a6b-1f2d3c4b5a69',
  email: 'riya@example.com',
  name: 'Riya',
  platformRole: 'customer',
  memberships: [],
};

function appWithBookings() {
  const calls: string[][] = [];
  const base = fakeDependencies();
  const app = createApp({
    ...base,
    auth: { ...base.auth, userFromToken: async (token) => (token === 'good' ? user : null) },
    bookings: {
      ...base.bookings,
      list: async (userId) => {
        calls.push([userId]);
        return { upcoming: [], past: [] };
      },
      cancel: async (userId, bookingId) => {
        calls.push([userId, bookingId]);
        if (bookingId === BOOKING_ID) throw new AppError(409, 'too_late_to_cancel', 'It is too late to cancel');
        return null;
      },
    },
  });
  return { app, calls };
}

describe('booking routes', () => {
  it.each([
    ['get', '/bookings'],
    ['post', `/bookings/${BOOKING_ID}/cancel`],
    ['post', `/bookings/${BOOKING_ID}/payment/check`],
  ] as const)('needs a login for %s %s', async (method, path) => {
    const { app, calls } = appWithBookings();
    expect((await request(app)[method](path)).status).toBe(401);
    expect(calls).toEqual([]);
  });

  it('lists only the bookings of the logged-in user', async () => {
    const { app, calls } = appWithBookings();
    const res = await request(app).get('/bookings?userId=other').set('Authorization', 'Bearer good');
    expect(res.body).toEqual({ upcoming: [], past: [] });
    expect(calls).toEqual([[user.id]]);
  });

  it('answers 409 when it is too late to cancel', async () => {
    const res = await request(appWithBookings().app)
      .post(`/bookings/${BOOKING_ID}/cancel`)
      .set('Authorization', 'Bearer good');
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('too_late_to_cancel');
  });

  it('answers 404 for a booking that is not theirs', async () => {
    const res = await request(appWithBookings().app)
      .post(`/bookings/${user.id}/cancel`)
      .set('Authorization', 'Bearer good');
    expect(res.status).toBe(404);
  });
});

describe('cancelDeadline', () => {
  it('is 2 hours before the show', () => {
    expect(cancelDeadline(new Date('2026-12-18T11:30:00Z')).toISOString()).toBe('2026-12-18T09:30:00.000Z');
  });
});
