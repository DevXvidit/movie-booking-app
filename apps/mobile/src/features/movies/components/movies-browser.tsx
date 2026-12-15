import type { MovieListStatus } from '@movie-booking/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { MovieGrid, MovieGridSkeleton } from '@/features/movies/components/movie-grid';
import { useMovies } from '@/features/movies/hooks';

export function MoviesBrowser() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<MovieListStatus>('now_showing');
  const { data, isPending, isError, isRefetching, refetch } = useMovies(status);

  const options = [
    { value: 'now_showing', label: t('movies.nowShowing') },
    { value: 'coming_soon', label: t('movies.comingSoon') },
  ] as const;

  return (
    <Screen title={t('tabs.movies')} refreshing={isRefetching} onRefresh={refetch}>
      <SegmentedControl options={options} value={status} onChange={setStatus} />
      {isPending ? (
        <MovieGridSkeleton label={t('movies.loadingList')} />
      ) : isError ? (
        <ErrorState message={t('movies.loadFailed')} onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState
          icon="film-outline"
          title={status === 'now_showing' ? t('movies.emptyNowShowingTitle') : t('movies.emptyComingSoonTitle')}
          message={status === 'now_showing' ? t('movies.emptyNowShowingMessage') : t('movies.emptyComingSoonMessage')}
        />
      ) : (
        <MovieGrid key={status} movies={data} status={status} />
      )}
    </Screen>
  );
}
