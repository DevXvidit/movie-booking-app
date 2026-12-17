import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  addMonths,
  formatLongDate,
  formatMonth,
  localDateParts,
  monthDays,
  monthOf,
  weekdayIndex,
  weekdayInitials,
} from '@/lib/dates';

const WEEKS_SHOWN = 6;

type MonthGridProps = {
  value: string;
  today: string;
  min: string;
  max: string;
  onSelect: (date: string) => void;
};

export function MonthGrid({ value, today, min, max, onSelect }: MonthGridProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const [month, setMonth] = useState(() => monthOf(value));
  const days = monthDays(month);
  const blanks = weekdayIndex(days[0] ?? month);

  const renderArrow = (step: -1 | 1) => {
    const next = addMonths(month, step);
    const disabled = next < monthOf(min) || next > monthOf(max);
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={step < 0 ? t('calendar.previousMonth') : t('calendar.nextMonth')}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => setMonth(next)}
        style={[styles.arrow, { backgroundColor: colors.surfaceMuted, opacity: disabled ? 0.35 : 1 }]}>
        <Ionicons name={step < 0 ? 'chevron-back' : 'chevron-forward'} size={20} color={colors.text} />
      </Pressable>
    );
  };

  const renderDay = (date: string) => {
    const selected = date === value;
    const disabled = date < min || date > max;
    const { day } = localDateParts(date, i18n.language);
    return (
      <View key={date} style={styles.cell}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={formatLongDate(date, i18n.language)}
          accessibilityState={{ selected, disabled }}
          disabled={disabled}
          onPress={() => onSelect(date)}
          style={({ pressed }) => [
            styles.day,
            pressed && { backgroundColor: colors.surfaceMuted },
            date === today && { borderColor: colors.accent, borderWidth: 1.5 },
            selected && { backgroundColor: colors.primary, borderWidth: 0 },
            disabled && styles.disabled,
          ]}>
          <AppText variant="label" color={selected ? 'onPrimary' : 'text'}>
            {day}
          </AppText>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.calendar}>
      <View style={styles.header}>
        {renderArrow(-1)}
        <AppText variant="subheading" accessibilityLiveRegion="polite">
          {formatMonth(month, i18n.language)}
        </AppText>
        {renderArrow(1)}
      </View>
      <View style={styles.row}>
        {weekdayInitials(i18n.language).map((initial, index) => (
          <View key={index} style={styles.cell}>
            <AppText variant="caption" color="textMuted">
              {initial}
            </AppText>
          </View>
        ))}
      </View>
      <View style={[styles.row, styles.weeks]}>
        {Array.from({ length: blanks }, (_, index) => (
          <View key={index} style={styles.cell} />
        ))}
        {days.map(renderDay)}
      </View>
    </View>
  );
}

const DAY_SIZE = 44;

const styles = StyleSheet.create({
  calendar: { gap: Spacing.md },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  arrow: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.pill },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  weeks: { minHeight: DAY_SIZE * WEEKS_SHOWN, alignContent: 'flex-start' },
  cell: { width: `${100 / 7}%`, alignItems: 'center' },
  day: { width: DAY_SIZE, height: DAY_SIZE, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.pill },
  disabled: { opacity: 0.3 },
});
