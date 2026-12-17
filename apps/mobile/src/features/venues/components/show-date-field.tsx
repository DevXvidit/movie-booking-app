import { MAX_SHOW_DAYS_AHEAD } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { MonthGrid } from '@/components/ui/month-grid';
import { Sheet } from '@/components/ui/sheet';
import { Spacing } from '@/constants/theme';
import { DateStrip } from '@/features/showtimes/components/date-strip';
import { formatLongDate, nextLocalDates } from '@/lib/dates';
import { selectionTick } from '@/lib/haptics';

type ShowDateFieldProps = { today: string; value: string; onChange: (date: string) => void };

export function ShowDateField({ today, value, onChange }: ShowDateFieldProps) {
  const { t, i18n } = useTranslation();
  const [isPicking, setIsPicking] = useState(false);
  const dates = nextLocalDates(today, MAX_SHOW_DAYS_AHEAD + 1);

  return (
    <View style={styles.field}>
      <View style={styles.header}>
        <AppText variant="subheading" style={styles.date}>
          {formatLongDate(value, i18n.language)}
        </AppText>
        <IconButton icon="calendar-outline" label={t('venue.openCalendar')} onPress={() => setIsPicking(true)} />
      </View>
      <DateStrip dates={dates} value={value} onChange={onChange} />
      {isPicking ? (
        <Sheet title={t('venue.pickDate')} onClose={() => setIsPicking(false)}>
          {(close) => (
            <>
              <MonthGrid
                value={value}
                today={today}
                min={today}
                max={dates.at(-1) ?? today}
                onSelect={(date) => {
                  selectionTick();
                  onChange(date);
                  close();
                }}
              />
              <AppText variant="caption" color="textMuted" align="center">
                {t('venue.datesAhead', { count: MAX_SHOW_DAYS_AHEAD })}
              </AppText>
            </>
          )}
        </Sheet>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  date: { flex: 1 },
});
