import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedRef,
  useAnimatedScrollHandler,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/ui/app-text';
import { selectionTick } from '@/lib/haptics';

const ITEM_HEIGHT = 44;
const ITEMS_ABOVE = 2;

export const WheelSize = { item: ITEM_HEIGHT, height: ITEM_HEIGHT * (ITEMS_ABOVE * 2 + 1) } as const;

type WheelProps<T extends string> = {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
};

export function Wheel<T extends string>({ label, options, value, onChange }: WheelProps<T>) {
  const list = useAnimatedRef<Animated.ScrollView>();
  const reducedMotion = useReducedMotion();
  const index = Math.max(0, options.indexOf(value));
  const current = useSharedValue(index);
  const last = options.length - 1;

  const report = (next: number) => {
    const option = options[next];
    if (option === undefined) return;
    selectionTick();
    onChange(option);
  };

  const follow = useAnimatedScrollHandler(({ contentOffset }) => {
    const next = Math.min(last, Math.max(0, Math.round(contentOffset.y / ITEM_HEIGHT)));
    if (next === current.get()) return;
    current.set(next);
    scheduleOnRN(report, next);
  });

  const moveTo = (next: number) => {
    if (next < 0 || next > last) return;
    list.current?.scrollTo({ y: next * ITEM_HEIGHT, animated: !reducedMotion });
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: value }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent }) => moveTo(index + (nativeEvent.actionName === 'increment' ? 1 : -1))}
      style={styles.wheel}>
      <Animated.ScrollView
        ref={list}
        contentOffset={{ x: 0, y: index * ITEM_HEIGHT }}
        contentContainerStyle={styles.content}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        overScrollMode="never"
        onScroll={follow}>
        {options.map((option, position) => (
          <Pressable key={option} onPress={() => moveTo(position)} style={styles.item}>
            <AppText variant="heading" color={option === value ? 'text' : 'textMuted'} style={option !== value && styles.faded}>
              {option}
            </AppText>
          </Pressable>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wheel: { flex: 1, height: WheelSize.height },
  content: { paddingVertical: ITEM_HEIGHT * ITEMS_ABOVE },
  item: { height: ITEM_HEIGHT, alignItems: 'center', justifyContent: 'center' },
  faded: { opacity: 0.6 },
});
