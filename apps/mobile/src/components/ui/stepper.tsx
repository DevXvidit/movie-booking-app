import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StepperProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

export function Stepper({ label, value, min, max, onChange }: StepperProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  const renderButton = (icon: 'add' | 'remove', next: number, accessibilityLabel: string) => {
    const disabled = next < min || next > max;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => onChange(next)}
        style={[styles.button, { backgroundColor: colors.surfaceMuted, opacity: disabled ? 0.4 : 1 }]}>
        <Ionicons name={icon} size={20} color={colors.text} />
      </Pressable>
    );
  };

  return (
    <View style={styles.row}>
      <AppText style={styles.label}>{label}</AppText>
      {renderButton('remove', value - 1, t('venue.less', { label }))}
      <AppText variant="subheading" align="center" accessibilityLiveRegion="polite" style={styles.value}>
        {value}
      </AppText>
      {renderButton('add', value + 1, t('venue.more', { label }))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  label: { flex: 1 },
  value: { minWidth: 32 },
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.pill },
});
