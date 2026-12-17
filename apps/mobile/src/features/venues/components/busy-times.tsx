import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { useCinemaDay } from '@/features/venues/hooks';
import { formatShowTime } from '@/lib/dates';

type BusyTimesProps = { cinemaId: string; screen: { id: string; name: string }; date: string };

export function BusyTimes({ cinemaId, screen, date }: BusyTimesProps) {
  const { t, i18n } = useTranslation();
  const { data: day } = useCinemaDay(cinemaId, date);
  if (day?.date !== date) return null;
  const shows = day.shows.filter(({ screenId }) => screenId === screen.id);
  if (shows.length === 0) return null;
  const time = (instant: string) => formatShowTime(instant, day.timeZone, i18n.language);
  const times = shows.map(({ startsAt, endsAt }) => `${time(startsAt)} – ${time(endsAt)}`).join(', ');

  return (
    <AppText variant="caption" color="textMuted">
      {t('venue.busy', { screen: screen.name, times })}
    </AppText>
  );
}
