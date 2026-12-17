import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Radius, Spacing } from '@/constants/theme';
import { useChosenCity, useCities } from '@/features/cities/hooks';
import { useMovie } from '@/features/movies/hooks';
import { CinemaShowtimesCard } from '@/features/showtimes/components/cinema-showtimes-card';
import { DateStrip } from '@/features/showtimes/components/date-strip';
import { useShowtimeDates, useShowtimes } from '@/features/showtimes/hooks';
import { openScreen } from '@/lib/navigation';

export function ShowtimesBrowser({ movieId }: { movieId: string }) {
  const { t } = useTranslation();
  const [chosenDate, setChosenDate] = useState<string | null>(null);

  const movie = useMovie(movieId);
  const cities = useCities();
  const city = useChosenCity();
  const dates = useShowtimeDates(movieId, city?.slug);
  const date = dates.data?.find((day) => day === chosenDate) ?? dates.data?.[0];
  const shows = useShowtimes(movieId, city?.slug, date);

  const refresh = () =>
    Promise.all([cities.refetch(), city && dates.refetch(), city && date && shows.refetch()]);

  const renderShows = () => {
    if (cities.isError || dates.isError || shows.isError) {
      return <ErrorState message={t('showtimes.loadFailed')} onRetry={() => void refresh()} />;
    }
    if (cities.data && !city) {
      return (
        <EmptyState
          icon="location-outline"
          title={t('city.choose')}
          actionLabel={t('city.choose')}
          onAction={() => openScreen('/city')}
        />
      );
    }
    if (city && dates.data?.length === 0) {
      return (
        <EmptyState
          icon="calendar-outline"
          title={t('showtimes.emptyTitle', { city: city.name })}
          message={t('showtimes.emptyMessage')}
        />
      );
    }
    if (!shows.data) return <ShowtimesSkeleton label={t('showtimes.loading')} />;
    if (shows.data.length === 0) {
      return (
        <EmptyState
          icon="time-outline"
          title={t('showtimes.emptyDayTitle')}
          message={t('showtimes.emptyDayMessage')}
        />
      );
    }
    return shows.data.map((cinema) => <CinemaShowtimesCard key={cinema.id} cinema={cinema} />);
  };

  return (
    <Screen onRefresh={refresh}>
      <ScreenHeader title={movie.data?.title ?? t('showtimes.title')} subtitle={city?.name} />
      {dates.data && date ? <DateStrip dates={dates.data} value={date} onChange={setChosenDate} /> : null}
      {renderShows()}
    </Screen>
  );
}

function ShowtimesSkeleton({ label }: { label: string }) {
  return (
    <View accessible accessibilityLabel={label} style={styles.skeleton}>
      {[0, 1].map((item) => (
        <Skeleton key={item} height={168} radius={Radius.lg} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: { gap: Spacing.lg },
});
