import { useEffect, useRef } from 'react';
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
  const positions = useRef(new Map<string, number>());
  const shownDate = useRef<string>(undefined);

  const show = (date: string, x: number) => {
    shownDate.current = date;
    strip.current?.scrollTo({ x: x - Spacing.lg, animated: false });
  };

  useEffect(() => {
    const x = positions.current.get(value);
    if (shownDate.current === undefined || shownDate.current === value || x === undefined) return;
    show(value, x);
  }, [value]);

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
              positions.current.set(date, layout.x);
              if (selected && shownDate.current === undefined) show(date, layout.x);
            }}
            onPress={() => {
              if (selected) return;
              selectionTick();
              shownDate.current = date;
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
