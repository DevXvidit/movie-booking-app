import { apiErrorSchema } from '@movie-booking/shared';
import type { z } from 'zod';

import { useSessionStore } from '@/store/session';

export const apiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000';

const TIMEOUT_MS = 30_000;

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

async function send(method: Method, path: string, body?: unknown, acceptStatuses: number[] = []): Promise<Response> {
  const { token } = useSessionStore.getState();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: controller.signal,
  }).finally(() => clearTimeout(timer));
  if (response.ok || acceptStatuses.includes(response.status)) return response;

  if (response.status === 401 && token && useSessionStore.getState().token === token) {
    useSessionStore.getState().end();
  }
  const parsed = apiErrorSchema.safeParse(await readJson(response));
  throw parsed.success
    ? new ApiError(response.status, parsed.data.error.code, parsed.data.error.message)
    : new ApiError(response.status, 'unknown', `Request failed with status ${response.status}`);
}

export async function apiGet<T>(path: string, schema: z.ZodType<T>, acceptStatuses: number[] = []): Promise<T> {
  const response = await send('GET', path, undefined, acceptStatuses);
  return schema.parse(await response.json());
}

export async function apiSend<T>(method: 'POST' | 'PATCH', path: string, body: unknown, schema: z.ZodType<T>): Promise<T> {
  const response = await send(method, path, body);
  return schema.parse(await response.json());
}

export async function apiCommand(method: 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<void> {
  await send(method, path, body);
}
