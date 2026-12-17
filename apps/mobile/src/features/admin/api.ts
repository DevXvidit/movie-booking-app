import {
  adminPartnersSchema,
  createdSchema,
  type AddPartnerBody,
  type AdminPartner,
  type Created,
  type ReviewBody,
} from '@movie-booking/shared';

import { apiCommand, apiGet, apiSend } from '@/api/client';

export async function fetchAdminPartners(): Promise<AdminPartner[]> {
  const { partners } = await apiGet('/admin/partners', adminPartnersSchema);
  return partners;
}

export function addPartner(body: AddPartnerBody): Promise<Created> {
  return apiSend('POST', '/admin/partners', body, createdSchema);
}

export function reviewPartner({ id, ...body }: ReviewBody & { id: string }): Promise<void> {
  return apiCommand('POST', `/admin/partners/${encodeURIComponent(id)}/review`, body);
}

export function reviewCinema({ id, approve }: { id: string; approve: boolean }): Promise<void> {
  return apiCommand('POST', `/admin/cinemas/${encodeURIComponent(id)}/review`, { approve });
}
