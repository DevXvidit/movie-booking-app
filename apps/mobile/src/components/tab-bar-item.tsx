import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { useTheme } from '@/hooks/use-theme';
import { tabBarCompact } from '@/lib/tab-bar-motion';

type IconName = ComponentProps<typeof Ionicons>['name'];

const icons: Record<string, { idle: IconName; active: IconName }> = {
  index: { idle: 'film-outline', active: 'film' },
  tickets: { idle: 'ticket-outline', active: 'ticket' },
  upcoming: { idle: 'calendar-outline', active: 'calendar' },
  search: { idle: 'search-outline', active: 'search' },
};

const LABEL_HEIGHT = 18;

type TabBarItemProps = {
  name: string;
  label: string;
  selected: boolean;
  onPress: (event: GestureResponderEvent) => void;
};

export function TabBarItem({ name, label, selected, onPress }: TabBarItemProps) {
  const { colors } = useTheme();
  const icon = icons[name];

  const iconMotion = useAnimatedStyle(() => ({
    transform: [{ translateY: (tabBarCompact.get() * LABEL_HEIGHT) / 2 }, { scale: 1 + tabBarCompact.get() * 0.15 }],
  }));
  const labelMotion = useAnimatedStyle(() => ({ opacity: 1 - tabBarCompact.get() }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.tab}>
      {icon ? (
        <Animated.View style={iconMotion}>
          <Ionicons
            name={selected ? icon.active : icon.idle}
            size={22}
            color={selected ? colors.accent : colors.textMuted}
          />
        </Animated.View>
      ) : null}
      <Animated.View style={labelMotion}>
        <AppText variant="caption" color={selected ? 'text' : 'textMuted'} maxFontSizeMultiplier={1.2}>
          {label}
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
});
