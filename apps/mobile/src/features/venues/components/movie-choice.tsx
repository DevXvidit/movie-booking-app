import type { MovieSummary } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Skeleton } from '@/components/ui/skeleton';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { MovieRow } from '@/features/movies/components/movie-row';
import { useMovieSearch } from '@/features/movies/hooks';
import { useDebounced } from '@/hooks/use-debounced';

const RESULTS_SHOWN = 6;
const TYPING_PAUSE_MS = 300;

type MovieChoiceProps = { value: MovieSummary | null; onChange: (movie: MovieSummary | null) => void };

export function MovieChoice({ value, onChange }: MovieChoiceProps) {
  const { t } = useTranslation();
  if (!value) return <MovieSearch onPick={onChange} />;
  return (
    <View style={styles.stack}>
      <AppText variant="label">{t('venue.movie')}</AppText>
      <MovieRow movie={value} />
      <Button variant="secondary" label={t('venue.changeMovie')} onPress={() => onChange(null)} />
    </View>
  );
}

function MovieSearch({ onPick }: { onPick: (movie: MovieSummary) => void }) {
  const { t } = useTranslation();
  const [text, setText] = useState('');
  const { data, isError, refetch } = useMovieSearch(useDebounced(text.trim(), TYPING_PAUSE_MS));

  return (
    <View style={styles.stack}>
      <TextField label={t('venue.searchMovie')} value={text} onChangeText={setText} autoCorrect={false} maxLength={80} />
      {data ? (
        data.slice(0, RESULTS_SHOWN).map((movie) => (
          <PressableScale key={movie.id} accessibilityRole="button" onPress={() => onPick(movie)}>
            <MovieRow movie={movie} />
          </PressableScale>
        ))
      ) : isError ? (
        <>
          <AppText color="danger">{t('venue.moviesFailed')}</AppText>
          <Button variant="secondary" label={t('common.tryAgain')} onPress={() => void refetch()} />
        </>
      ) : (
        <Skeleton height={90} accessibilityLabel={t('movies.loadingList')} />
      )}
      {data?.length === 0 ? <AppText color="textMuted">{t('venue.noMovies')}</AppText> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.sm },
});
