import type { CurrentUser } from '@movie-booking/shared';
import request from 'supertest';
import { describe, expect, it } from 'vitest';

import { createApp } from '@/app';
import { canReview } from '@/features/admin/service';
import { fakeDependencies } from '@/test/dependencies';

const ID = '5c2e9d18-7b3f-4d6a-9e1c-2f4a6b8c0d1e';

function appAs(platformRole: CurrentUser['platformRole']) {
  const reviews: unknown[] = [];
  const base = fakeDependencies();
  const user: CurrentUser = { id: ID, email: 'a@example.com', name: 'A', platformRole, memberships: [] };
  const app = createApp({
    ...base,
    auth: { ...base.auth, userFromToken: async (token) => (token === 'good' ? user : null) },
    admin: { ...base.admin, reviewPartner: async (_admin, id, review) => void reviews.push([id, review]) },
  });
  const review = (body: object) =>
    request(app).post(`/admin/partners/${ID}/review`).set('Authorization', 'Bearer good').send(body);
  return { app, review, reviews };
}

describe('admin routes', () => {
  it('refuses visitors and customers', async () => {
    const { app, review, reviews } = appAs('customer');
    expect((await request(app).get('/admin/partners')).status).toBe(401);
    expect((await review({ status: 'approved' })).status).toBe(403);
    expect(reviews).toEqual([]);
  });

  it('lets a platform admin approve', async () => {
    const { review, reviews } = appAs('platform_admin');
    expect((await review({ status: 'approved' })).status).toBe(204);
    expect(reviews).toEqual([[ID, { status: 'approved', note: '' }]]);
  });

  it('needs a reason to reject or suspend', async () => {
    const { review, reviews } = appAs('platform_admin');
    expect((await review({ status: 'rejected' })).status).toBe(400);
    expect((await review({ status: 'suspended', note: '  ' })).status).toBe(400);
    expect(reviews).toEqual([]);
  });
});

describe('canReview', () => {
  it('follows the onboarding flow', () => {
    expect(canReview('pending', 'approved')).toBe(true);
    expect(canReview('approved', 'suspended')).toBe(true);
    expect(canReview('suspended', 'approved')).toBe(true);
    expect(canReview('approved', 'rejected')).toBe(false);
    expect(canReview('rejected', 'approved')).toBe(false);
    expect(canReview('pending', 'suspended')).toBe(false);
  });
});
