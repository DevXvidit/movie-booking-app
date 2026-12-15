import type { SeatHold } from '@movie-booking/shared';
import type { TFunction } from 'i18next';

import type { PriceRow } from '@/components/ui/price-rows';
import { formatMoney } from '@/lib/money';

type Priced = Pick<SeatHold, 'convenienceFeeMinor' | 'totalMinor' | 'currency'> & {
  seats: Pick<SeatHold['seats'][number], 'label' | 'seatType' | 'priceMinor'>[];
};

export function bookingPriceRows(priced: Priced, t: TFunction, locale: string): PriceRow[] {
  const money = (amountMinor: number) => formatMoney(amountMinor, priced.currency, locale);
  return [
    ...priced.seats.map(({ label, seatType, priceMinor }) => ({
      label: `${label} · ${t(`seatTypes.${seatType}`)}`,
      price: money(priceMinor),
    })),
    { label: t('checkout.fee'), price: money(priced.convenienceFeeMinor) },
    { label: t('checkout.total'), price: money(priced.totalMinor), strong: true },
  ];
}
