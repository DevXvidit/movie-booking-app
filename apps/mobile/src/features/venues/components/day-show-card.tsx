import type { CinemaDay } from '@movie-booking/shared';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { languageName } from '@/features/movies/format';
import { formatShowTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';

type DayShowCardProps = { show: CinemaDay['shows'][number]; timeZone: string; currency: string };

export function DayShowCard({ show, timeZone, currency }: DayShowCardProps) {
  const { t, i18n } = useTranslation();
  const details = [show.screenName, languageName(show.language, t), t(`formats.${show.format}`)].join(' · ');

  return (
    <Card>
      <AppText variant="label" color="accent">
        {formatShowTime(show.startsAt, timeZone, i18n.language)}
      </AppText>
      <AppText variant="subheading" numberOfLines={2}>
        {show.movieTitle}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {details}
      </AppText>
      <AppText variant="caption">
        {`${t('venue.sold', { sold: show.seatsSold, total: show.seatsTotal })} · ${formatMoney(show.salesMinor, currency, i18n.language)}`}
      </AppText>
    </Card>
  );
}
