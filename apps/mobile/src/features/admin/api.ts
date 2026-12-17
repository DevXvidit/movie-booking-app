import {
  adminPartnersSchema,
  createdSchema,
  type AddPartnerBody,
  type AdminPartner,
  type CinemaInput,
  type Created,
  type PartnerStatusBody,
} from '@movie-booking/shared';

import { apiCommand, apiGet, apiSend } from '@/api/client';

export async function fetchAdminPartners(): Promise<AdminPartner[]> {
  const { partners } = await apiGet('/admin/partners', adminPartnersSchema);
  return partners;
}

export function addPartner(body: AddPartnerBody): Promise<Created> {
  return apiSend('POST', '/admin/partners', body, createdSchema);
}

const partnerPath = (id: string) => `/admin/partners/${encodeURIComponent(id)}`;

export function addCinema(partnerId: string, body: CinemaInput): Promise<Created> {
  return apiSend('POST', `${partnerPath(partnerId)}/cinemas`, body, createdSchema);
}

export function setPartnerStatus(partnerId: string, body: PartnerStatusBody): Promise<void> {
  return apiCommand('PATCH', `${partnerPath(partnerId)}/status`, body);
}
