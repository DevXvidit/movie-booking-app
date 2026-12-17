import { StyleSheet, type DimensionValue } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';

import { Gradients, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type SkeletonProps = {
  height: number;
  width?: DimensionValue;
  radius?: number;
  accessibilityLabel?: string;
};

export function Skeleton({ height, width = '100%', radius = Radius.lg, accessibilityLabel }: SkeletonProps) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();

  return (
    <Animated.View
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      style={[styles.block, { height, width, borderRadius: radius, backgroundColor: colors.surface }]}>
      {reducedMotion ? null : <Animated.View style={[StyleSheet.absoluteFill, styles.shine, sweep]} />}
    </Animated.View>
  );
}

const sweep: CSSAnimationProperties = {
  animationName: { from: { transform: [{ translateX: '-100%' }] }, to: { transform: [{ translateX: '100%' }] } },
  animationDuration: 1400,
  animationIterationCount: 'infinite',
  animationTimingFunction: 'linear',
};

const styles = StyleSheet.create({
  block: { overflow: 'hidden' },
  shine: { backgroundImage: Gradients.shine },
});
