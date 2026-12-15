import { tmdbImageUrl, type MovieDetails } from '@movie-booking/shared';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  type SharedValue,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Chip } from '@/components/ui/chip';
import { Spacing } from '@/constants/theme';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { movieMeta } from '@/features/movies/format';
import { useTheme } from '@/hooks/use-theme';
import { formatLocalDate } from '@/lib/dates';

const POSTER_WIDTH = 112;

type MovieHeroProps = {
  movie: MovieDetails;
  scrollY: SharedValue<number>;
  backdropHeight: number;
};

export function MovieHero({ movie, scrollY, backdropHeight }: MovieHeroProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const backdrop = tmdbImageUrl(movie.backdropPath, 'w780');
  const status = movie.isNowShowing
    ? t('movies.inCinemas')
    : movie.releaseDate
      ? t('movies.releasesOn', { date: formatLocalDate(movie.releaseDate, i18n.language) })
      : null;

  const parallax = useAnimatedStyle(() => {
    if (reducedMotion) return {};
    const y = scrollY.get();
    const h = backdropHeight;
    return {
      transform: [
        { translateY: interpolate(y, [-h, 0, h], [-h / 2, 0, h / 2], Extrapolation.CLAMP) },
        { scale: interpolate(y, [-h, 0], [2, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <View>
      <View style={[styles.backdropFrame, { height: backdropHeight, backgroundColor: colors.surfaceMuted }]}>
        {backdrop ? (
          <Animated.View style={[StyleSheet.absoluteFill, parallax]}>
            <Image source={{ uri: backdrop }} contentFit="cover" transition={200} style={StyleSheet.absoluteFill} />
          </Animated.View>
        ) : null}
      </View>
      <View style={[styles.summary, { backgroundColor: colors.background }]}>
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
            <View style={styles.chips}>
              {movie.genres.map((genre) => (
                <Chip key={genre} label={genre} />
              ))}
            </View>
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
  backdropFrame: { width: '100%' },
  summary: { flexDirection: 'row', gap: Spacing.lg, paddingHorizontal: Spacing.lg },
  posterLift: { marginTop: -Spacing.xxl * 2 },
  text: { flex: 1, gap: Spacing.sm, paddingTop: Spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
});
