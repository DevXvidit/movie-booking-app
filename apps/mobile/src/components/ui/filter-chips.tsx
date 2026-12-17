import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectionTick } from '@/lib/haptics';

type FilterChipsProps = {
  options: readonly { value: string; label: string }[];
  selected: string | null;
  onChange: (value: string | null) => void;
};

export function FilterChips({ options, selected, onChange }: FilterChipsProps) {
  const { colors } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.content}>
      {options.map(({ value, label }) => {
        const isOn = value === selected;
        return (
          <Pressable
            key={value}
            accessibilityRole="button"
            accessibilityState={{ selected: isOn }}
            onPress={() => {
              selectionTick();
              onChange(isOn ? null : value);
            }}
            style={[
              styles.chip,
              {
                backgroundColor: isOn ? colors.primary : colors.surface,
                borderColor: isOn ? colors.primary : colors.border,
              },
            ]}>
            <AppText variant="label" color={isOn ? 'onPrimary' : 'text'}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  strip: { flexGrow: 0, marginHorizontal: -Spacing.lg },
  content: { gap: Spacing.sm, paddingHorizontal: Spacing.lg },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
});
