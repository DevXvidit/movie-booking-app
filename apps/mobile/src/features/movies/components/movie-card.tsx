import type { MovieListStatus, MovieSummary } from '@movie-booking/shared';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Duration, Ease, Stagger } from '@/constants/motion';
import { Gradients, Radius, Spacing } from '@/constants/theme';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { movieMeta } from '@/features/movies/format';
import { useTheme } from '@/hooks/use-theme';
import { localDateParts } from '@/lib/dates';
import { openScreen } from '@/lib/navigation';

type MovieCardProps = {
  movie: MovieSummary;
  status: MovieListStatus;
  index: number;
};

const BOOK_HEIGHT = 44;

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
  const { id, title, posterPath, releaseDate } = movie;
  const canBook = status === 'now_showing';
  const release = releaseDate ? localDateParts(releaseDate, i18n.language) : null;
  const subtitle =
    !canBook && release
      ? t('movies.releasesOn', { date: `${release.day} ${release.month}` })
      : movieMeta({ ...movie, runtimeMinutes: null }, t);

  return (
    <Animated.View entering={entering} style={styles.fill}>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${subtitle}`}
        onPress={() => openScreen({ pathname: '/movies/[id]', params: { id } })}
        style={[styles.card, { backgroundColor: colors.surface }]}>
        <MoviePoster path={posterPath} size="w342" label={t('movies.posterOf', { title })} />
        <View style={[styles.shade, canBook && styles.aboveButton]}>
          <AppText variant="label" numberOfLines={2}>
            {title}
          </AppText>
          <AppText variant="caption" color={canBook ? 'textMuted' : 'accent'} numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>
      </PressableScale>
      {canBook ? (
        <View style={styles.book}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={t('movies.bookTitle', { title })}
            onPress={() => openScreen({ pathname: '/movies/[id]/showtimes', params: { id } })}
            style={[styles.bookButton, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
            <AppText variant="label">{t('movies.bookNow')}</AppText>
          </PressableScale>
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  card: { borderRadius: Radius.lg, overflow: 'hidden' },
  shade: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    padding: Spacing.md,
    backgroundImage: Gradients.posterText,
  },
  aboveButton: { paddingBottom: BOOK_HEIGHT + Spacing.sm * 2 + Spacing.xs },
  book: { position: 'absolute', left: Spacing.sm, right: Spacing.sm, bottom: Spacing.sm },
  bookButton: {
    height: BOOK_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
