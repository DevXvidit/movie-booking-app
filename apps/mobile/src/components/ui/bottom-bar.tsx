import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function BottomBar({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={[styles.bar, { borderTopColor: colors.border }]}>{children}</View>;
}

const styles = StyleSheet.create({
  bar: { gap: Spacing.sm, padding: Spacing.lg, borderTopWidth: StyleSheet.hairlineWidth },
});
