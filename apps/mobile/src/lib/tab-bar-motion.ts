import { makeMutable, withTiming } from 'react-native-reanimated';

import { Duration, Ease } from '@/constants/motion';

const SCROLL_STEP = 8;

const compact = makeMutable(0);
const lastY = makeMutable(0);

export const tabBarCompact = compact;

export function followScroll(y: number, maxY: number) {
  'worklet';
  const moved = y - lastY.get();
  if (Math.abs(moved) < SCROLL_STEP) return;
  lastY.set(y);
  const goal = moved > 0 && y > 0 && y < maxY ? 1 : moved < 0 || y <= 0 ? 0 : compact.get();
  if (goal !== compact.get()) compact.set(withTiming(goal, { duration: Duration.indicator, easing: Ease.out }));
}

export function openTabBar() {
  lastY.set(0);
  compact.set(withTiming(0, { duration: Duration.indicator, easing: Ease.out }));
}
