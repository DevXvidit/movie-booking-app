import { healthSchema } from '@movie-booking/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { fakeDependencies } from '@/test/dependencies';

describe('GET /health', () => {
  it('reports ok when the database answers', async () => {
    const app = createApp(fakeDependencies());
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(healthSchema.parse(res.body)).toMatchObject({ status: 'ok', database: 'up' });
  });

  it('reports degraded with 503 when the database is down', async () => {
    const app = createApp(fakeDependencies({ checkDatabase: async () => false }));
    const res = await request(app).get('/health');

    expect(res.status).toBe(503);
    expect(healthSchema.parse(res.body)).toMatchObject({ status: 'degraded', database: 'down' });
  });
});

describe('unknown routes', () => {
  it('answer 404 with an error body', async () => {
    const app = createApp(fakeDependencies());
    const res = await request(app).get('/nope');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: { code: 'not_found', message: 'No route for GET /nope' } });
  });
});
