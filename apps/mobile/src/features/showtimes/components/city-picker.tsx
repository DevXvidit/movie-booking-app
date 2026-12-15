import type { City } from '@movie-booking/shared';
import { Pressable, ScrollView, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectionTick } from '@/lib/haptics';

type CityPickerProps = {
  cities: City[];
  value: string;
  onChange: (slug: string) => void;
};

export function CityPicker({ cities, value, onChange }: CityPickerProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <ScrollView
      horizontal
      accessibilityRole="tablist"
      accessibilityLabel={t('showtimes.city')}
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.content}>
      {cities.map((city) => {
        const selected = city.slug === value;
        return (
          <Pressable
            key={city.slug}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              selectionTick();
              onChange(city.slug);
            }}
            style={[styles.city, { backgroundColor: selected ? colors.primary : colors.surface }]}>
            <AppText variant="label" color={selected ? 'onPrimary' : 'text'}>
              {city.name}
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
  city: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.lg, borderRadius: Radius.pill },
});
