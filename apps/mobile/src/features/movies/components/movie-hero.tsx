import { tmdbImageUrl, type MovieDetails } from '@movie-booking/shared';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { Spacing } from '@/constants/theme';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { movieMeta } from '@/features/movies/format';
import { formatLocalDate } from '@/lib/dates';
import { useTheme } from '@/hooks/use-theme';

const POSTER_WIDTH = 112;

export function MovieHero({ movie }: { movie: MovieDetails }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const backdrop = tmdbImageUrl(movie.backdropPath, 'w780');
  const status = movie.isNowShowing
    ? t('movies.inCinemas')
    : movie.releaseDate
      ? t('movies.releasesOn', { date: formatLocalDate(movie.releaseDate, i18n.language) })
      : null;

  return (
    <View>
      <View style={[styles.backdrop, { backgroundColor: colors.surfaceMuted }]}>
        {backdrop ? <Image source={{ uri: backdrop }} contentFit="cover" transition={200} style={styles.fill} /> : null}
        <View style={[styles.back, { top: insets.top + Spacing.sm }]}>
          <BackButton />
        </View>
      </View>
      <View style={styles.summary}>
        <View style={styles.posterLift}>
          <MoviePoster
            path={movie.posterPath}
            size="w342"
            width={POSTER_WIDTH}
            label={t('movies.posterOf', { title: movie.title })}
          />
        </View>
        <View style={styles.text}>
          <AppText variant="heading" accessibilityRole="header">
            {movie.title}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {movieMeta(movie, t)}
          </AppText>
          {movie.genres.length > 0 ? (
            <AppText variant="caption" color="textMuted">
              {movie.genres.join(', ')}
            </AppText>
          ) : null}
          {status ? (
            <AppText variant="label" color={movie.isNowShowing ? 'success' : 'primary'}>
              {status}
            </AppText>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { width: '100%', aspectRatio: 16 / 9 },
  fill: { width: '100%', height: '100%' },
  back: { position: 'absolute', left: Spacing.lg },
  summary: { flexDirection: 'row', gap: Spacing.lg, paddingHorizontal: Spacing.lg },
  posterLift: { marginTop: -Spacing.xxl * 2 },
  text: { flex: 1, gap: Spacing.xs, paddingTop: Spacing.md },
});
