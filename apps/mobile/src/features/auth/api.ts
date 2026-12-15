import { currentUserSchema, loginResultSchema, type CurrentUser, type LoginResult } from '@movie-booking/shared';

import { apiCommand, apiGet, apiSend } from '@/api/client';

export function sendLoginCode(email: string): Promise<void> {
  return apiCommand('POST', '/auth/code', { email });
}

export function login(input: { email: string; code: string }): Promise<LoginResult> {
  return apiSend('POST', '/auth/login', input, loginResultSchema);
}

export function logout(): Promise<void> {
  return apiCommand('POST', '/auth/logout');
}

export function fetchMe(): Promise<CurrentUser> {
  return apiGet('/me', currentUserSchema);
}

export function updateName(name: string): Promise<CurrentUser> {
  return apiSend('PATCH', '/me', { name }, currentUserSchema);
}
