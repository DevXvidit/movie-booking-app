import type { CinemaDay } from '@movie-booking/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormError } from '@/components/ui/form-error';
import { PriceRows } from '@/components/ui/price-rows';
import { DayShowCard } from '@/features/venues/components/day-show-card';
import { useRemoveShow } from '@/features/venues/hooks';
import { formatShowTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';

type Show = CinemaDay['shows'][number];

export function DayShows({ cinemaId, day }: { cinemaId: string; day: CinemaDay }) {
  const { t, i18n } = useTranslation();
  const remove = useRemoveShow(cinemaId);
  const [asked, setAsked] = useState<Show | null>(null);
  const sum = (key: 'seatsSold' | 'salesMinor' | 'commissionMinor') =>
    day.shows.reduce((total, show) => total + show[key], 0);
  const money = (amount: number) => formatMoney(amount, day.currency, i18n.language);

  return (
    <>
      <Card>
        <AppText variant="subheading">{t('venue.sales')}</AppText>
        <PriceRows
          rows={[
            { label: t('venue.seatsSold'), price: String(sum('seatsSold')) },
            { label: t('venue.ticketSales'), price: money(sum('salesMinor')) },
            { label: t('venue.commission'), price: money(sum('commissionMinor')) },
            { label: t('venue.earned'), price: money(sum('salesMinor') - sum('commissionMinor')), strong: true },
          ]}
        />
      </Card>
      <FormError error={remove.error} />
      {day.shows.map((show) => (
        <DayShowCard
          key={show.id}
          show={show}
          timeZone={day.timeZone}
          currency={day.currency}
          onRemove={() => setAsked(show)}
        />
      ))}
      {asked ? (
        <ConfirmDialog
          visible
          title={t('venue.removeShowTitle')}
          message={t('venue.removeShowMessage', {
            movie: asked.movieTitle,
            time: formatShowTime(asked.startsAt, day.timeZone, i18n.language),
          })}
          confirmLabel={t('venue.removeShow')}
          cancelLabel={t('venue.keepShow')}
          onConfirm={() => {
            setAsked(null);
            remove.mutate(asked.id);
          }}
          onCancel={() => setAsked(null)}
        />
      ) : null}
    </>
  );
}
