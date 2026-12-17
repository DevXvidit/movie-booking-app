import type { MovieSummary } from '@movie-booking/shared';
import type { TFunction } from 'i18next';

import { en } from '@/i18n/locales/en';
import { splitMinutes } from '@/lib/dates';

type LanguageCode = keyof typeof en.languages;

function isKnownLanguage(code: string): code is LanguageCode {
  return code in en.languages;
}

export function languageName(code: string, t: TFunction): string {
  return isKnownLanguage(code) ? t(`languages.${code}`) : code.toUpperCase();
}

function runtimeLabel(totalMinutes: number | null, t: TFunction): string | null {
  if (!totalMinutes) return null;
  const { hours, minutes } = splitMinutes(totalMinutes);
  return hours > 0 ? t('movies.runtime', { hours, minutes }) : t('movies.runtimeMinutesOnly', { minutes });
}

export function movieMeta(
  movie: { certificate: string | null; originalLanguage: string; runtimeMinutes: number | null },
  t: TFunction,
): string {
  return [movie.certificate, languageName(movie.originalLanguage, t), runtimeLabel(movie.runtimeMinutes, t)]
    .filter(Boolean)
    .join(' · ');
}

export function movieFacts(movie: MovieSummary, t: TFunction): string[] {
  return [movie.genres[0], runtimeLabel(movie.runtimeMinutes, t), languageName(movie.originalLanguage, t), movie.certificate]
    .filter((fact): fact is string => Boolean(fact));
}
