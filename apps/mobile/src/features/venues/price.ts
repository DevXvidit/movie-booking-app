import { MAX_PRICE_MINOR } from '@movie-booking/shared';

export function parsePriceMinor(text: string): number | null {
  if (!/^\d{1,6}$/.test(text.trim())) return null;
  const minor = Number(text) * 100;
  return minor >= 100 && minor <= MAX_PRICE_MINOR ? minor : null;
}
