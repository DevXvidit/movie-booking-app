import Ionicons from '@expo/vector-icons/Ionicons';
import { useIsMutating } from '@tanstack/react-query';
import { useRef, type ComponentProps } from 'react';
import { ActivityIndicator, StyleSheet, type GestureResponderEvent } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TAP_PAUSE_MS = 400;

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  icon?: ComponentProps<typeof Ionicons>['name'];
};

export function Button({ label, onPress, variant = 'primary', loading = false, icon }: ButtonProps) {
  const { colors } = useTheme();
  const isSending = useIsMutating() > 0;
  const tappedAt = useRef(-TAP_PAUSE_MS);
  const isDisabled = loading || isSending;
  const color = ({ primary: 'onPrimary', secondary: 'text', danger: 'danger' } as const)[variant];
  const backgroundColor = variant === 'primary' ? colors.primary : colors.surfaceMuted;

  const press = ({ nativeEvent: { timestamp } }: GestureResponderEvent) => {
    if (timestamp - tappedAt.current < TAP_PAUSE_MS) return;
    tappedAt.current = timestamp;
    onPress();
  };

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ busy: loading, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={press}
      style={[styles.button, { backgroundColor }, isSending && !loading && styles.waiting]}>
      {loading ? (
        <ActivityIndicator size="small" color={colors[color]} />
      ) : icon ? (
        <Ionicons name={icon} size={18} color={colors[color]} />
      ) : null}
      <AppText variant="label" color={color}>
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
    minHeight: 52,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
  },
  waiting: { opacity: 0.45 },
});
