import type { CurrentUser } from '@movie-booking/shared';
import { describe, expect, it } from 'vitest';

import { requireApprovedMember, requireMember, requirePlatformAdmin } from '@/features/partners/access';

type Membership = CurrentUser['memberships'][number];

const user = (membership: Partial<Membership> = {}, platformRole: CurrentUser['platformRole'] = 'customer') => ({
  id: 'user',
  email: 'a@example.com',
  name: 'A',
  platformRole,
  memberships: [
    { partnerId: 'mine', partnerName: 'Mine', partnerStatus: 'approved', role: 'staff', ...membership } as Membership,
  ],
});

describe('partner access', () => {
  it('lets members in only to their own partner', () => {
    expect(requireMember(user(), 'mine').role).toBe('staff');
    expect(() => requireMember(user(), 'other')).toThrow('access');
  });

  it('keeps staff out of manager actions', () => {
    expect(() => requireMember(user(), 'mine', ['owner', 'manager'])).toThrow('access');
    expect(requireMember(user({ role: 'manager' }), 'mine', ['owner', 'manager']).role).toBe('manager');
  });

  it.each(['pending', 'rejected', 'suspended'] as const)('stops changes while the partner is %s', (partnerStatus) => {
    expect(() => requireApprovedMember(user({ role: 'owner', partnerStatus }), 'mine', ['owner'])).toThrow('approved');
  });

  it('does not treat a partner owner as a platform admin', () => {
    expect(() => requirePlatformAdmin(user({ role: 'owner' }))).toThrow('access');
    expect(() => requirePlatformAdmin(user({}, 'platform_admin'))).not.toThrow();
  });
});
