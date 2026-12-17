import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Radius, Spacing } from '@/constants/theme';
import { TabHeader } from '@/features/cities/components/tab-header';
import { useChosenCity } from '@/features/cities/hooks';
import { BookableMovies } from '@/features/movies/components/bookable-movies';
import { FeaturedMovies, fanPosterWidth } from '@/features/movies/components/featured-movies';
import { useMovies } from '@/features/movies/hooks';
import { openScreen } from '@/lib/navigation';

const FEATURED_COUNT = 6;

export function MoviesHome() {
  const { t } = useTranslation();
  const city = useChosenCity();
  const { data, isError, refetch } = useMovies('now_showing');

  return (
    <Screen bleed aboveTabBar onRefresh={() => refetch()}>
      <View style={styles.margin}>
        <TabHeader title={t('tabs.movies')} />
      </View>
      {data && data.length > 0 ? (
        <View style={styles.content}>
          <FeaturedMovies key={city?.slug} movies={data.slice(0, FEATURED_COUNT)} />
          <BookableMovies movies={data} cityName={city?.name} />
        </View>
      ) : data && city ? (
        <EmptyState
          icon={city.hasCinemas ? 'film-outline' : 'business-outline'}
          title={t(city.hasCinemas ? 'movies.noneInCityTitle' : 'city.noCinemasTitle', { city: city.name })}
          message={t(city.hasCinemas ? 'movies.noneInCityMessage' : 'city.noCinemasMessage')}
          actionLabel={t('city.another')}
          onAction={() => openScreen('/city')}
        />
      ) : isError ? (
        <ErrorState message={t('movies.loadFailed')} onRetry={() => void refetch()} />
      ) : (
        <HomeSkeleton />
      )}
    </Screen>
  );
}

function HomeSkeleton() {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const posterWidth = fanPosterWidth(width);

  return (
    <View accessible accessibilityLabel={t('movies.loadingList')} style={styles.skeleton}>
      <Skeleton height={posterWidth * 1.5} width={posterWidth} radius={Radius.xl} />
      <Skeleton height={28} width={200} radius={Radius.sm} />
      <Skeleton height={28} width={260} radius={Radius.pill} />
      <Skeleton height={52} width={180} radius={Radius.pill} />
    </View>
  );
}

const styles = StyleSheet.create({
  margin: { paddingHorizontal: Spacing.lg },
  content: { gap: Spacing.xxl },
  skeleton: { alignItems: 'center', gap: Spacing.lg, paddingTop: Spacing.xl },
});
