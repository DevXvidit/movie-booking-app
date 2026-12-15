import type { MovieListStatus, MovieSummary } from '@movie-booking/shared';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Duration, Ease, Stagger } from '@/constants/motion';
import { Radius, Spacing } from '@/constants/theme';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { movieMeta } from '@/features/movies/format';
import { useTheme } from '@/hooks/use-theme';
import { formatLocalDate } from '@/lib/dates';
import { openScreen } from '@/lib/navigation';

type MovieCardProps = {
  movie: MovieSummary;
  status: MovieListStatus;
  index: number;
};

export function MovieCard({ movie, status, index }: MovieCardProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const entering = useMemo(
    () =>
      index < Stagger.maxItems
        ? FadeInDown.duration(Duration.entrance)
            .delay(index * Stagger.stepMs)
            .easing(Ease.out)
        : undefined,
    [index],
  );
  const subtitle =
    status === 'coming_soon' && movie.releaseDate
      ? t('movies.releasesOn', { date: formatLocalDate(movie.releaseDate, i18n.language) })
      : movieMeta({ ...movie, certificate: null }, t);

  return (
    <Animated.View entering={entering} style={styles.cell}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${movie.title}, ${[movie.certificate, subtitle].filter(Boolean).join(', ')}`}
        onPress={() => openScreen({ pathname: '/movies/[id]', params: { id: movie.id } })}
        style={styles.card}>
        <View>
          <MoviePoster path={movie.posterPath} size="w342" label={t('movies.posterOf', { title: movie.title })} />
          {movie.certificate ? (
            <View style={[styles.badge, { backgroundColor: colors.scrim }]}>
              <AppText variant="caption" style={{ color: colors.onScrim }}>
                {movie.certificate}
              </AppText>
            </View>
          ) : null}
        </View>
        <View style={styles.text}>
          <AppText variant="label" numberOfLines={2}>
            {movie.title}
          </AppText>
          <AppText variant="caption" color="textMuted" numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cell: { flex: 1 },
  card: { gap: Spacing.sm },
  text: { gap: 2 },
  badge: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
});
