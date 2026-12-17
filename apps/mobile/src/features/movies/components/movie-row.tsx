import type { MovieSummary } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { movieMeta } from '@/features/movies/format';
import { useTheme } from '@/hooks/use-theme';

export function MovieRow({ movie }: { movie: MovieSummary }) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View style={[styles.row, { backgroundColor: colors.surface }]}>
      <MoviePoster path={movie.posterPath} size="w185" label={t('movies.posterOf', { title: movie.title })} width={52} />
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={2}>
          {movie.title}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {movieMeta(movie, t)}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.sm, borderRadius: Radius.lg },
  text: { flex: 1, gap: 2 },
});
