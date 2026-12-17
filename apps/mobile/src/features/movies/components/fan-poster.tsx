import { tmdbImageUrl, type MovieSummary } from '@movie-booking/shared';
import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type FanPosterProps = {
  movie: MovieSummary;
  index: number;
  page: SharedValue<number>;
  width: number;
};

const STEPS = [-3, -2, -1, 0, 1, 2, 3];

export function FanPoster({ movie, index, page, width }: FanPosterProps) {
  const { colors } = useTheme();
  const uri = tmdbImageUrl(movie.posterPath, 'w500');

  const placement = useAnimatedStyle(() => {
    const step = index - page.get();
    const at = (values: number[]) => interpolate(step, STEPS, values, Extrapolation.CLAMP);
    return {
      zIndex: 10 - Math.round(Math.abs(step) * 2),
      opacity: at([0, 1, 1, 1, 1, 1, 0]),
      transform: [
        { translateX: at([-0.42, -0.36, -0.22, 0, 0.22, 0.36, 0.42]) * width },
        { rotate: `${at([-14, -12, -7, 0, 7, 12, 14])}deg` },
        { scale: at([0.7, 0.76, 0.88, 1, 0.88, 0.76, 0.7]) },
      ],
    };
  });
  const dim = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(index - page.get()), [0, 1, 2], [0, 0.6, 0.85], Extrapolation.CLAMP),
  }));

  return (
    <Animated.View style={[styles.poster, { width, backgroundColor: colors.surfaceMuted }, placement]}>
      {uri ? <Image source={{ uri }} contentFit="cover" transition={200} style={StyleSheet.absoluteFill} /> : null}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colors.background }, dim]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  poster: {
    position: 'absolute',
    aspectRatio: 2 / 3,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    transformOrigin: 'bottom',
  },
});
