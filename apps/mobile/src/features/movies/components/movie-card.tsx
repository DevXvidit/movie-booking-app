import type { MovieListStatus, MovieSummary } from '@movie-booking/shared';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Spacing } from '@/constants/theme';
import { movieMeta } from '@/features/movies/format';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { formatLocalDate } from '@/lib/dates';
import { openScreen } from '@/lib/navigation';

type MovieCardProps = {
  movie: MovieSummary;
  status: MovieListStatus;
};

export function MovieCard({ movie, status }: MovieCardProps) {
  const { t, i18n } = useTranslation();
  const subtitle =
    status === 'coming_soon' && movie.releaseDate
      ? t('movies.releasesOn', { date: formatLocalDate(movie.releaseDate, i18n.language) })
      : movieMeta(movie, t);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${movie.title}, ${subtitle}`}
      onPress={() => openScreen({ pathname: '/movies/[id]', params: { id: movie.id } })}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.75 : 1 }]}>
      <MoviePoster path={movie.posterPath} size="w342" label={t('movies.posterOf', { title: movie.title })} />
      <View style={styles.text}>
        <AppText variant="label" numberOfLines={2}>
          {movie.title}
        </AppText>
        <AppText variant="caption" color="textMuted" numberOfLines={1}>
          {subtitle}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, gap: Spacing.sm },
  text: { gap: Spacing.xs },
});
