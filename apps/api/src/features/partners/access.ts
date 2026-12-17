import type { CurrentUser } from '@movie-booking/shared';

import { AppError } from '@/lib/app-error';

type Membership = CurrentUser['memberships'][number];

const notAllowed = () => new AppError(403, 'not_allowed', 'You do not have access to this');

export function requireMember(
  user: CurrentUser,
  partnerId: string,
  roles: Membership['role'][] = ['owner', 'manager', 'staff'],
): Membership {
  const membership = user.memberships.find((member) => member.partnerId === partnerId);
  if (!membership || !roles.includes(membership.role)) throw notAllowed();
  return membership;
}

export function requireApprovedMember(user: CurrentUser, partnerId: string, roles: Membership['role'][]): Membership {
  const membership = requireMember(user, partnerId, roles);
  if (membership.partnerStatus !== 'approved') {
    throw new AppError(409, 'partner_not_approved', 'This company is not approved');
  }
  return membership;
}

export function partnersToScanFor(user: CurrentUser): string[] {
  const doorTeams = user.memberships.filter(({ role }) => role !== 'owner');
  if (doorTeams.length === 0) throw notAllowed();
  return doorTeams
    .filter(({ partnerStatus }) => partnerStatus === 'approved' || partnerStatus === 'suspended')
    .map(({ partnerId }) => partnerId);
}

export function requirePlatformAdmin(user: CurrentUser) {
  if (user.platformRole !== 'platform_admin') throw notAllowed();
}
