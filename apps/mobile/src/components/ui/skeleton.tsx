import type { DimensionValue } from 'react-native';
import Animated, { useReducedMotion, type CSSAnimationProperties } from 'react-native-reanimated';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const pulse = {
  from: { opacity: 1 },
  to: { opacity: 0.45 },
};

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
      style={[
        { height, width, borderRadius: radius, backgroundColor: colors.surface },
        !reducedMotion && pulseAnimation,
      ]}
    />
  );
}

const pulseAnimation: CSSAnimationProperties = {
  animationName: pulse,
  animationDuration: 900,
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
  animationTimingFunction: 'ease-in-out',
};
