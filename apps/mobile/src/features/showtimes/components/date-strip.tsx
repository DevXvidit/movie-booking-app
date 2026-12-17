import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, type ScrollViewInstance } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatLocalDate, localDateParts } from '@/lib/dates';
import { selectionTick } from '@/lib/haptics';

type DateStripProps = {
  dates: string[];
  value: string;
  onChange: (date: string) => void;
};

export function DateStrip({ dates, value, onChange }: DateStripProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const strip = useRef<ScrollViewInstance>(null);
  const isPlaced = useRef(false);

  return (
    <ScrollView
      ref={strip}
      horizontal
      accessibilityRole="tablist"
      accessibilityLabel={t('showtimes.date')}
      showsHorizontalScrollIndicator={false}
      style={styles.strip}
      contentContainerStyle={styles.content}>
      {dates.map((date) => {
        const selected = date === value;
        const { weekday, day, month } = localDateParts(date, i18n.language);
        const color = selected ? 'onPrimary' : 'text';
        return (
          <Pressable
            key={date}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={`${weekday} ${formatLocalDate(date, i18n.language)}`}
            onLayout={({ nativeEvent: { layout } }) => {
              if (!selected || isPlaced.current) return;
              isPlaced.current = true;
              strip.current?.scrollTo({ x: layout.x - Spacing.lg, animated: false });
            }}
            onPress={() => {
              if (selected) return;
              selectionTick();
              onChange(date);
            }}
            style={[styles.day, { backgroundColor: selected ? colors.primary : colors.surface }]}>
            <AppText variant="caption" color={color}>
              {weekday}
            </AppText>
            <AppText variant="subheading" color={color}>
              {day}
            </AppText>
            <AppText variant="caption" color={color}>
              {month}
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
  day: { minWidth: 60, alignItems: 'center', padding: Spacing.sm, borderRadius: Radius.md },
});
