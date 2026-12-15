import { currentUserSchema, loginResultSchema, type CurrentUser } from '@movie-booking/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { AppError } from '@/lib/app-error';
import { fakeDependencies } from '@/test/dependencies';

const user: CurrentUser = {
  id: '3f0c8a52-5f4e-4a39-9a6b-1f2d3c4b5a69',
  email: 'riya@example.com',
  name: 'Riya',
  platformRole: 'customer',
  memberships: [],
};

function appWithAuth() {
  const calls: string[] = [];
  const app = createApp(
    fakeDependencies({
      auth: {
        sendCode: async (email) => void calls.push(`code ${email}`),
        login: async (email, code) => {
          calls.push(`login ${email} ${code}`);
          if (code !== '123456') throw new AppError(400, 'invalid_code', 'That code is not right');
          return { token: 'good', user };
        },
        logout: async (token) => void calls.push(`logout ${token}`),
        userFromToken: async (token) => (token === 'good' ? user : null),
        rename: async (id, name) => {
          calls.push(`rename ${id}`);
          return { ...user, name };
        },
      },
    }),
  );
  return { app, calls };
}

describe('login', () => {
  it('sends a code to a cleaned-up email', async () => {
    const { app, calls } = appWithAuth();
    const res = await request(app).post('/auth/code').send({ email: ' Riya@Example.com ' });
    expect(res.status).toBe(204);
    expect(calls).toEqual(['code riya@example.com']);
  });

  it('refuses something that is not an email', async () => {
    const { app, calls } = appWithAuth();
    const res = await request(app).post('/auth/code').send({ email: 'riya' });
    expect(res.status).toBe(400);
    expect(calls).toEqual([]);
  });

  it('refuses a missing body', async () => {
    expect((await request(appWithAuth().app).post('/auth/code')).status).toBe(400);
  });

  it('limits how many codes can be asked for', async () => {
    const { app, calls } = appWithAuth();
    for (let count = 0; count < 5; count++) await request(app).post('/auth/code').send({ email: user.email });
    const res = await request(app).post('/auth/code').send({ email: user.email });
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('too_many_requests');
    expect(calls).toHaveLength(5);
  });

  it('returns a token and the user for the right code', async () => {
    const res = await request(appWithAuth().app).post('/auth/login').send({ email: user.email, code: '123456' });
    expect(loginResultSchema.parse(res.body)).toEqual({ token: 'good', user });
  });

  it('answers 400 for a wrong code', async () => {
    const res = await request(appWithAuth().app).post('/auth/login').send({ email: user.email, code: '000000' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('invalid_code');
  });
});

describe('the logged-in user', () => {
  it.each([undefined, 'Bearer bad', 'Basic good', 'good'])('answers 401 for the header %s', async (header) => {
    const get = request(appWithAuth().app).get('/me');
    const res = await (header ? get.set('Authorization', header) : get);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('not_logged_in');
  });

  it('returns the user', async () => {
    const res = await request(appWithAuth().app).get('/me').set('Authorization', 'Bearer good');
    expect(currentUserSchema.parse(res.body)).toEqual(user);
  });

  it('changes only the name of the logged-in user', async () => {
    const { app, calls } = appWithAuth();
    const res = await request(app)
      .patch('/me')
      .set('Authorization', 'Bearer good')
      .send({ name: ' Asha ', platformRole: 'platform_admin', id: 'other' });
    expect(res.body).toEqual({ ...user, name: 'Asha' });
    expect(calls).toEqual([`rename ${user.id}`]);
  });

  it('logs out the session that was used', async () => {
    const { app, calls } = appWithAuth();
    const res = await request(app).post('/auth/logout').set('Authorization', 'Bearer good');
    expect(res.status).toBe(204);
    expect(calls).toEqual(['logout good']);
  });
});
