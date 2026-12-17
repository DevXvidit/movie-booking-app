import type { MovieSummary } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { FilterChips } from '@/components/ui/filter-chips';
import { SectionHeader } from '@/components/ui/section-header';
import { Spacing } from '@/constants/theme';
import { MovieGrid } from '@/features/movies/components/movie-grid';
import { languageName } from '@/features/movies/format';

export function BookableMovies({ movies, cityName }: { movies: MovieSummary[]; cityName?: string }) {
  const { t } = useTranslation();
  const [chosen, setChosen] = useState<string | null>(null);
  const languages = [...new Set(movies.map(({ originalLanguage }) => originalLanguage))];
  const language = chosen && languages.includes(chosen) ? chosen : null;
  const shown = language ? movies.filter(({ originalLanguage }) => originalLanguage === language) : movies;

  return (
    <View style={styles.section}>
      <SectionHeader
        title={t('movies.nowShowing')}
        note={cityName && t('movies.countInCity', { count: movies.length, city: cityName })}
      />
      {languages.length > 1 ? (
        <FilterChips
          options={languages.map((value) => ({ value, label: languageName(value, t) }))}
          selected={language}
          onChange={setChosen}
        />
      ) : null}
      <MovieGrid key={language ?? 'all'} movies={shown} status="now_showing" />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.lg, paddingHorizontal: Spacing.lg },
});
