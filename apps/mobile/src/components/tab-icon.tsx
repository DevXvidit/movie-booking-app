import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { useTheme } from '@/hooks/use-theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type TabIconProps = {
  name: IconName;
  activeName: IconName;
  focused: boolean;
  size: number;
};

export function TabIcon({ name, activeName, focused, size }: TabIconProps) {
  const { colors } = useTheme();

  return <Ionicons name={focused ? activeName : name} size={size} color={focused ? colors.primary : colors.textMuted} />;
}
