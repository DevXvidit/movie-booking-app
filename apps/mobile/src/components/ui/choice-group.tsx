import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectionTick } from '@/lib/haptics';

type ChoiceGroupProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onPress: (value: T) => void;
  multiple?: boolean;
};

export function ChoiceGroup<T extends string>({
  label,
  options,
  selected,
  onPress,
  multiple = false,
}: ChoiceGroupProps<T>) {
  const { colors } = useTheme();

  return (
    <View accessibilityRole={multiple ? undefined : 'radiogroup'} accessibilityLabel={label} style={styles.group}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.options}>
        {options.map((option) => {
          const checked = selected.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityState={{ checked }}
              onPress={() => {
                if (checked && !multiple) return;
                selectionTick();
                onPress(option.value);
              }}
              style={[styles.option, { backgroundColor: checked ? colors.primary : colors.surface }]}>
              <AppText variant="label" color={checked ? 'onPrimary' : 'text'}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.sm },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  option: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.lg, borderRadius: Radius.pill },
});
