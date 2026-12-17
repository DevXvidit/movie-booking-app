import type { MovieSummary } from '@movie-booking/shared';
import { useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  FadeIn,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { Duration } from '@/constants/motion';
import { Gradients, Radius, Spacing } from '@/constants/theme';
import { FanPoster } from '@/features/movies/components/fan-poster';
import { movieFacts } from '@/features/movies/format';
import { useTheme } from '@/hooks/use-theme';
import { openScreen } from '@/lib/navigation';

const SIDE_POSTERS = 2;

const captionFade = FadeIn.duration(Duration.fade);

export const fanPosterWidth = (screenWidth: number) => Math.min(Math.round(screenWidth * 0.56), 280);

function popularInTheMiddle(movies: MovieSummary[]): { order: MovieSummary[]; start: number } {
  const [first, second, third, fourth, ...rest] = movies;
  if (!first || !second || !third || !fourth) return { order: movies, start: 0 };
  return { order: [fourth, second, first, third, ...rest], start: SIDE_POSTERS };
}

export function FeaturedMovies({ movies: byPopularity }: { movies: MovieSummary[] }) {
  const { order: movies, start } = popularInTheMiddle(byPopularity);
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [current, setCurrent] = useState(start);
  const page = useSharedValue(start);
  const posterWidth = fanPosterWidth(width);
  const height = posterWidth * 1.5 + Spacing.xl * 2;
  const movie = movies[Math.min(current, movies.length - 1)];

  const onScroll = useAnimatedScrollHandler((event) => {
    page.set(event.contentOffset.x / width);
  });
  useAnimatedReaction(
    () => Math.round(page.get()),
    (index, previous) => {
      if (previous !== null && index !== previous) scheduleOnRN(setCurrent, index);
    },
  );

  if (!movie) return null;

  return (
    <View style={styles.section}>
      <View style={{ height }}>
        <View style={styles.glow} />
        <View collapsable={false} style={styles.fan}>
          {movies.map((item, index) => (
            <FanPoster key={item.id} movie={item} index={index} page={page} width={posterWidth} />
          ))}
        </View>
        <Animated.ScrollView
          horizontal
          pagingEnabled
          contentOffset={{ x: start * width, y: 0 }}
          accessibilityLabel={t('movies.featured')}
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          style={StyleSheet.absoluteFill}>
          {movies.map(({ id, title }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={title}
              onPress={() => openScreen({ pathname: '/movies/[id]', params: { id } })}
              style={{ width, height }}
            />
          ))}
        </Animated.ScrollView>
      </View>
      <Animated.View key={movie.id} entering={captionFade} style={styles.caption}>
        <AppText variant="title" align="center" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
          {movie.title}
        </AppText>
        <View style={styles.chips}>
          {movieFacts(movie, t).map((fact) => (
            <Chip key={fact} label={fact} />
          ))}
        </View>
        <View style={styles.book}>
          <Button
            label={t('movies.bookTickets')}
            onPress={() => openScreen({ pathname: '/movies/[id]/showtimes', params: { id: movie.id } })}
          />
        </View>
      </Animated.View>
      <View style={styles.dots}>
        {movies.map(({ id }, index) => (
          <View
            key={id}
            style={[
              styles.dot,
              index === current ? [styles.activeDot, { backgroundColor: colors.accent }] : { backgroundColor: colors.border },
            ]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.md },
  glow: {
    position: 'absolute',
    top: -Spacing.xxl,
    bottom: -Spacing.xxl,
    left: 0,
    right: 0,
    backgroundImage: Gradients.glow,
    pointerEvents: 'none',
  },
  fan: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' },
  caption: { gap: Spacing.md, paddingHorizontal: Spacing.lg },
  chips: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: Spacing.sm, minHeight: 30 },
  book: { alignSelf: 'center', marginTop: Spacing.xs },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: Spacing.xs },
  dot: { width: 6, height: 6, borderRadius: Radius.pill },
  activeDot: { width: 18 },
});
