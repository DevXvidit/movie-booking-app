import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TabBarItem } from '@/components/tab-bar-item';
import { BottomLight } from '@/components/ui/bottom-light';
import { Duration, Ease } from '@/constants/motion';
import { Gradients, Radius, Spacing, TabBar } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectionTick } from '@/lib/haptics';
import { openTabBar, tabBarCompact } from '@/lib/tab-bar-motion';

const PADDING = 5;
const TAB_PAUSE_MS = 250;

export function FloatingTabBar({ state, descriptors, navigateToTab, emitter }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [tabWidth, setTabWidth] = useState(0);
  const changedAt = useRef(0);
  const offset = useSharedValue(0);
  const { index: current, routes } = state;

  useEffect(() => {
    offset.set(withTiming(current * tabWidth, { duration: Duration.indicator, easing: Ease.out }));
  }, [current, tabWidth, offset]);

  const barMotion = useAnimatedStyle(() => ({
    transform: [{ translateY: tabBarCompact.get() * 6 }, { scale: 1 - tabBarCompact.get() * 0.14 }],
  }));
  const pillMotion = useAnimatedStyle(() => ({ transform: [{ translateX: offset.get() }] }));

  const press = (key: string, selected: boolean, pressedAt: number) => {
    if (pressedAt - changedAt.current < TAB_PAUSE_MS) return;
    const event = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    openTabBar();
    if (selected || event.defaultPrevented) return;
    changedAt.current = pressedAt;
    selectionTick();
    navigateToTab(key);
  };

  return (
    <View style={[styles.dock, { paddingBottom: insets.bottom + TabBar.margin }]}>
      <BottomLight />
      <Animated.View
        accessibilityRole="tablist"
        onLayout={(event) => setTabWidth((event.nativeEvent.layout.width - PADDING * 2) / routes.length)}
        style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.border }, barMotion]}>
        {tabWidth > 0 ? (
          <Animated.View style={[styles.pill, { width: tabWidth, borderColor: colors.border }, pillMotion]} />
        ) : null}
        {routes.map((route, index) => (
          <TabBarItem
            key={route.key}
            name={route.name}
            label={descriptors[route.key]?.options.title ?? route.name}
            selected={index === current}
            onPress={(event) => press(route.key, index === current, event.nativeEvent.timestamp)}
          />
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    backgroundImage: Gradients.tabBarFade,
    pointerEvents: 'box-none',
  },
  bar: {
    flexDirection: 'row',
    height: TabBar.height,
    padding: PADDING,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundImage: Gradients.tabBar,
    transformOrigin: 'bottom',
  },
  pill: {
    position: 'absolute',
    top: PADDING,
    bottom: PADDING,
    left: PADDING,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundImage: Gradients.tabPill,
  },
});
