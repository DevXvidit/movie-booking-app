export function formatMoney(amountMinor: number, currency: string, locale: string): string {
  const hasFraction = amountMinor % 100 !== 0;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(amountMinor / 100);
}
