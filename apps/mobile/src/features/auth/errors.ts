import type { TFunction } from 'i18next';

import { ApiError } from '@/api/client';
import { en } from '@/i18n/locales/en';

type KnownError = keyof typeof en.auth.errors;

function isKnownError(code: string): code is KnownError {
  return code in en.auth.errors;
}

export function authErrorMessage(error: unknown, t: TFunction): string {
  const code = error instanceof ApiError && isKnownError(error.code) ? error.code : 'unknown';
  return t(`auth.errors.${code}`);
}
