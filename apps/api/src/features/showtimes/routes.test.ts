import {
  cityListSchema,
  showtimeDatesSchema,
  showtimeDetailsSchema,
  showtimeListSchema,
  type ShowtimeDetails,
} from '@movie-booking/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { fakeDependencies } from '@/test/dependencies';

const MOVIE_ID = '3f0c8a52-5f4e-4a39-9a6b-1f2d3c4b5a69';
const SHOW_ID = '8b1d7c34-2a6e-4f0b-8c5d-7e9f1a2b3c4d';
const CINEMA_ID = '5c2e9d18-7b3f-4d6a-9e1c-2f4a6b8c0d1e';

const cinema = {
  id: CINEMA_ID,
  name: 'Test Cinema',
  address: '1 Test Road',
  timeZone: 'Asia/Kolkata',
  currency: 'INR',
};

const show = {
  id: SHOW_ID,
  startsAt: '2026-12-15T13:30:00.000Z',
  language: 'hi',
  format: '2d' as const,
  screenName: 'Audi 1',
  seatsLeft: 120,
};

const details: ShowtimeDetails = {
  ...show,
  endsAt: '2026-12-15T16:15:00.000Z',
  movie: { id: MOVIE_ID, title: 'Test Movie', posterPath: null, certificate: 'UA' },
  cinema,
  prices: [{ seatType: 'regular', priceMinor: 18000 }],
};

function appWithShowtimes() {
  const asked: string[][] = [];
  const app = createApp(
    fakeDependencies({
      showtimes: {
        cities: async () => [{ slug: 'mumbai', name: 'Mumbai', state: 'Maharashtra' }],
        dates: async (...args) => {
          asked.push(args);
          return ['2026-12-15'];
        },
        list: async (...args) => {
          asked.push(args);
          return [{ ...cinema, showtimes: [{ ...show, priceFromMinor: 18000 }] }];
        },
        get: async (id) => (id === SHOW_ID ? details : null),
      },
    }),
  );
  return { app, asked };
}

describe('showtime routes', () => {
  it('lists the cities', async () => {
    const res = await request(appWithShowtimes().app).get('/cities');
    expect(res.status).toBe(200);
    expect(cityListSchema.parse(res.body).cities).toHaveLength(1);
  });

  it('lists the dates of a movie in a city', async () => {
    const { app, asked } = appWithShowtimes();
    const res = await request(app).get(`/movies/${MOVIE_ID}/showtime-dates?city=mumbai`);
    expect(showtimeDatesSchema.parse(res.body).dates).toEqual(['2026-12-15']);
    expect(asked).toEqual([[MOVIE_ID, 'mumbai']]);
  });

  it('lists the shows of a movie by cinema', async () => {
    const { app, asked } = appWithShowtimes();
    const res = await request(app).get(`/movies/${MOVIE_ID}/showtimes?city=mumbai&date=2026-12-15`);
    expect(showtimeListSchema.parse(res.body).cinemas[0]?.showtimes).toHaveLength(1);
    expect(asked).toEqual([[MOVIE_ID, 'mumbai', '2026-12-15']]);
  });

  it.each(['', '?city=mumbai', '?city=mumbai&date=2026-02-30', '?city=mumbai&date=today', '?date=2026-12-15'])(
    'refuses the query "%s"',
    async (query) => {
      const { app, asked } = appWithShowtimes();
      const res = await request(app).get(`/movies/${MOVIE_ID}/showtimes${query}`);
      expect(res.status).toBe(400);
      expect(asked).toEqual([]);
    },
  );

  it('returns one show', async () => {
    const res = await request(appWithShowtimes().app).get(`/showtimes/${SHOW_ID}`);
    expect(showtimeDetailsSchema.parse(res.body)).toEqual(details);
  });

  it('answers 404 for a show that is not available', async () => {
    const res = await request(appWithShowtimes().app).get(`/showtimes/${MOVIE_ID}`);
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('showtime_not_found');
  });
});
