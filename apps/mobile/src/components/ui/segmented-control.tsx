import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Duration, Ease } from '@/constants/motion';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectionTick } from '@/lib/haptics';

type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: SegmentedControlProps<T>) {
  const { colors } = useTheme();
  const [segmentWidth, setSegmentWidth] = useState(0);
  const index = Math.max(0, options.findIndex((option) => option.value === value));
  const offset = useSharedValue(0);

  useEffect(() => {
    offset.set(withTiming(index * segmentWidth, { duration: Duration.indicator, easing: Ease.inOut }));
  }, [index, segmentWidth, offset]);

  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));

  return (
    <View
      accessibilityRole="tablist"
      onLayout={(event) => setSegmentWidth((event.nativeEvent.layout.width - Spacing.xs * 2) / options.length)}
      style={[styles.track, { backgroundColor: colors.surfaceMuted }]}>
      {segmentWidth > 0 ? (
        <Animated.View style={[styles.pill, { width: segmentWidth, backgroundColor: colors.surface }, pillStyle]} />
      ) : null}
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              selectionTick();
              onChange(option.value);
            }}
            style={styles.segment}>
            <AppText variant="label" color={selected ? 'text' : 'textMuted'} align="center">
              {option.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: Radius.pill, padding: Spacing.xs },
  pill: { position: 'absolute', top: Spacing.xs, bottom: Spacing.xs, left: Spacing.xs, borderRadius: Radius.pill },
  segment: { flex: 1, paddingVertical: Spacing.sm, minHeight: 44, justifyContent: 'center' },
});
