import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Radius, Spacing } from '@/constants/theme';
import { useMovie } from '@/features/movies/hooks';
import { CinemaShowtimesCard } from '@/features/showtimes/components/cinema-showtimes-card';
import { CityPicker } from '@/features/showtimes/components/city-picker';
import { DateStrip } from '@/features/showtimes/components/date-strip';
import { useCities, useShowtimeDates, useShowtimes } from '@/features/showtimes/hooks';
import { useCityStore } from '@/store/city';

export function ShowtimesBrowser({ movieId }: { movieId: string }) {
  const { t } = useTranslation();
  const chosenSlug = useCityStore((state) => state.slug);
  const chooseCity = useCityStore((state) => state.choose);
  const [chosenDate, setChosenDate] = useState<string | null>(null);

  const movie = useMovie(movieId);
  const cities = useCities();
  const city = cities.data?.find(({ slug }) => slug === chosenSlug) ?? cities.data?.[0];
  const dates = useShowtimeDates(movieId, city?.slug);
  const date = dates.data?.find((day) => day === chosenDate) ?? dates.data?.[0];
  const shows = useShowtimes(movieId, city?.slug, date);

  const refresh = () => {
    void cities.refetch();
    if (city) void dates.refetch();
    if (city && date) void shows.refetch();
  };

  const renderShows = () => {
    if (cities.isError || dates.isError || shows.isError) {
      return <ErrorState message={t('showtimes.loadFailed')} onRetry={refresh} />;
    }
    if (cities.data && !city) {
      return (
        <EmptyState
          icon="business-outline"
          title={t('showtimes.noCitiesTitle')}
          message={t('showtimes.noCitiesMessage')}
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
    <Screen refreshing={dates.isRefetching || shows.isRefetching} onRefresh={refresh}>
      <ScreenHeader title={movie.data?.title ?? t('showtimes.title')} subtitle={movie.data && t('showtimes.title')} />
      {cities.data && city ? <CityPicker cities={cities.data} value={city.slug} onChange={chooseCity} /> : null}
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
