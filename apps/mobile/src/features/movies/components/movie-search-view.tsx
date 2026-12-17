import type { MovieSummary } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { TabHeader } from '@/features/cities/components/tab-header';
import { MovieRow } from '@/features/movies/components/movie-row';
import { useMovies } from '@/features/movies/hooks';
import { openScreen } from '@/lib/navigation';

export function MovieSearchView() {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const nowShowing = useMovies('now_showing');
  const comingSoon = useMovies('coming_soon');
  const query = text.trim().toLowerCase();
  const matches = (movies: MovieSummary[]) => movies.filter(({ title }) => title.toLowerCase().includes(query));
  const refresh = () => Promise.all([nowShowing.refetch(), comingSoon.refetch()]);

  const renderResults = () => {
    if (nowShowing.data && comingSoon.data) {
      const bookable = matches(nowShowing.data);
      const later = query ? matches(comingSoon.data) : [];
      if (bookable.length + later.length === 0) {
        return (
          <EmptyState
            icon="search-outline"
            title={query ? t('movies.noMatchTitle') : t('movies.emptyNowShowingTitle')}
            message={query ? t('movies.noMatchMessage') : t('movies.noneInCityMessage')}
          />
        );
      }
      return (
        <>
          <Results title={t('movies.nowShowing')} movies={bookable} />
          <Results title={t('movies.comingSoon')} movies={later} />
        </>
      );
    }
    if (nowShowing.isError || comingSoon.isError) {
      return <ErrorState message={t('movies.loadFailed')} onRetry={() => void refresh()} />;
    }
    return [0, 1, 2, 3].map((item) => <Skeleton key={item} height={94} />);
  };

  return (
    <Screen aboveTabBar>
      <TabHeader title={t('tabs.search')} />
      <TextField
        label={t('movies.search')}
        placeholder={t('movies.searchHint')}
        value={text}
        onChangeText={setText}
        autoCorrect={false}
        returnKeyType="search"
        maxLength={80}
      />
      {renderResults()}
    </Screen>
  );
}

function Results({ title, movies }: { title: string; movies: MovieSummary[] }) {
  if (movies.length === 0) return null;
  return (
    <View style={styles.list}>
      <SectionHeader title={title} />
      {movies.map((movie) => (
        <PressableScale
          key={movie.id}
          accessibilityRole="button"
          onPress={() => openScreen({ pathname: '/movies/[id]', params: { id: movie.id } })}>
          <MovieRow movie={movie} />
        </PressableScale>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ list: { gap: Spacing.md } });
