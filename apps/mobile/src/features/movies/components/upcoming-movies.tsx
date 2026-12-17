import type { MovieSummary } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { TabHeader } from '@/features/cities/components/tab-header';
import { MovieGrid, MovieGridSkeleton } from '@/features/movies/components/movie-grid';
import { useMovies } from '@/features/movies/hooks';
import { formatMonth } from '@/lib/dates';

function byMonth(movies: MovieSummary[]): [string, MovieSummary[]][] {
  const months = new Map<string, MovieSummary[]>();
  for (const movie of movies) {
    const month = movie.releaseDate?.slice(0, 7);
    if (month) months.set(month, [...(months.get(month) ?? []), movie]);
  }
  return [...months];
}

export function UpcomingMovies() {
  const { t, i18n } = useTranslation();
  const { data, isError, refetch } = useMovies('coming_soon');

  return (
    <Screen aboveTabBar onRefresh={() => refetch()}>
      <TabHeader title={t('movies.comingSoon')} />
      {data ? (
        data.length > 0 ? (
          <View style={styles.months}>
            {byMonth(data).map(([month, movies]) => (
              <View key={month} style={styles.month}>
                <SectionHeader
                  title={formatMonth(month, i18n.language)}
                  note={t('movies.count', { count: movies.length })}
                />
                <MovieGrid movies={movies} status="coming_soon" />
              </View>
            ))}
          </View>
        ) : (
          <EmptyState
            icon="calendar-outline"
            title={t('movies.emptyComingSoonTitle')}
            message={t('movies.emptyComingSoonMessage')}
          />
        )
      ) : isError ? (
        <ErrorState message={t('movies.loadFailed')} onRetry={() => void refetch()} />
      ) : (
        <MovieGridSkeleton label={t('movies.loadingList')} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  months: { gap: Spacing.xxl },
  month: { gap: Spacing.lg },
});
