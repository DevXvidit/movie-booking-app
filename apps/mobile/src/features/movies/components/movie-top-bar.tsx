import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, Extrapolation, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const BAR_HEIGHT = 56;
const FADE_DISTANCE = 32;

type MovieTopBarProps = {
  title: string;
  scrollY: SharedValue<number>;
  showAfter: number;
};

export function MovieTopBar({ title, scrollY, showAfter }: MovieTopBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const start = Math.max(0, showAfter - insets.top - BAR_HEIGHT - FADE_DISTANCE);

  const fadeIn = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.get(), [start, start + FADE_DISTANCE], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <View style={[styles.bar, { paddingTop: insets.top, height: insets.top + BAR_HEIGHT }]}>
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: colors.background, borderBottomColor: colors.border },
          styles.background,
          styles.passThrough,
          fadeIn,
        ]}
      />
      <View style={styles.row}>
        <BackButton overImage />
        <Animated.View style={[styles.title, styles.passThrough, fadeIn]}>
          <AppText variant="subheading" numberOfLines={1}>
            {title}
          </AppText>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, pointerEvents: 'box-none' },
  background: { borderBottomWidth: StyleSheet.hairlineWidth },
  row: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    pointerEvents: 'box-none',
  },
  passThrough: { pointerEvents: 'none' },
  title: { flex: 1 },
});
