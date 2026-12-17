import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type PickerFieldProps = {
  label: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  value: string | null;
  placeholder: string;
  error?: string;
  onPress: () => void;
};

export function PickerField({ label, icon, value, placeholder, error, onPress }: PickerFieldProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${value ?? placeholder}`}
        onPress={onPress}
        style={[
          styles.input,
          { backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.border },
        ]}>
        <Ionicons name={icon} size={20} color={colors.accent} />
        <AppText variant={value ? 'label' : 'body'} color={value ? 'text' : 'textMuted'} style={styles.value}>
          {value ?? placeholder}
        </AppText>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </PressableScale>
      {error ? (
        <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.sm },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    minHeight: 52,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  value: { flex: 1 },
});
