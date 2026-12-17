import {
  cityListSchema,
  createdSchema,
  partnerSchema,
  type CinemaInput,
  type City,
  type Created,
  type InviteBody,
  type Partner,
} from '@movie-booking/shared';

import { apiCommand, apiGet, apiSend } from '@/api/client';

const partnerPath = (id: string) => `/partners/${encodeURIComponent(id)}`;

export async function fetchPartnerCities(): Promise<City[]> {
  const { cities } = await apiGet('/partner-cities', cityListSchema);
  return cities;
}

export function fetchPartner(id: string): Promise<Partner> {
  return apiGet(partnerPath(id), partnerSchema);
}

export function addCinema(partnerId: string, body: CinemaInput): Promise<Created> {
  return apiSend('POST', `${partnerPath(partnerId)}/cinemas`, body, createdSchema);
}

const memberPath = (partnerId: string, memberId: string) =>
  `${partnerPath(partnerId)}/members/${encodeURIComponent(memberId)}`;

export function changeMemberRole(partnerId: string, memberId: string, role: InviteBody['role']): Promise<void> {
  return apiCommand('PATCH', memberPath(partnerId, memberId), { role });
}

export function removeMember(partnerId: string, memberId: string): Promise<void> {
  return apiCommand('DELETE', memberPath(partnerId, memberId));
}

export function inviteMember(partnerId: string, body: InviteBody): Promise<void> {
  return apiCommand('POST', `${partnerPath(partnerId)}/members`, body);
}
