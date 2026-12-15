import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary';
  loading?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
};

export function Button({ label, onPress, variant = 'primary', loading = false, icon }: ButtonProps) {
  const { colors } = useTheme();
  const primary = variant === 'primary';

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading, disabled: loading }}
      disabled={loading}
      onPress={onPress}
      style={[styles.button, { backgroundColor: primary ? colors.primary : colors.surfaceMuted }]}>
      {loading ? (
        <ActivityIndicator size="small" color={primary ? colors.onPrimary : colors.text} />
      ) : icon ? (
        <Ionicons name={icon} size={18} color={primary ? colors.onPrimary : colors.text} />
      ) : null}
      <AppText variant="label" color={primary ? 'onPrimary' : 'text'}>
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
  },
});
