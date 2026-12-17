import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { PickerField } from '@/components/ui/picker-field';
import { Sheet } from '@/components/ui/sheet';
import { Wheel, WheelSize } from '@/components/ui/wheel';
import { Radius, Spacing } from '@/constants/theme';
import { clockOf, hours, localTimeOf, minutes, periods } from '@/features/venues/clock';
import { useTheme } from '@/hooks/use-theme';
import { formatClock } from '@/lib/dates';

const FIRST_TIME = '19:00';

type ShowTimeFieldProps = {
  value: string | null;
  timeZone: string;
  error?: string;
  onChange: (time: string) => void;
};

export function ShowTimeField({ value, timeZone, error, onChange }: ShowTimeFieldProps) {
  const { t, i18n } = useTranslation();
  const [isPicking, setIsPicking] = useState(false);

  return (
    <>
      <PickerField
        label={t('venue.startTime')}
        icon="time-outline"
        value={value && formatClock(value, i18n.language)}
        placeholder={t('venue.pickTime')}
        error={error}
        onPress={() => setIsPicking(true)}
      />
      {isPicking ? (
        <Sheet title={t('venue.startTime')} onClose={() => setIsPicking(false)}>
          {(close) => (
            <TimeWheels
              initialTime={value ?? FIRST_TIME}
              timeZone={timeZone}
              onSet={(time) => {
                onChange(time);
                close();
              }}
            />
          )}
        </Sheet>
      ) : null}
    </>
  );
}

type TimeWheelsProps = { initialTime: string; timeZone: string; onSet: (time: string) => void };

function TimeWheels({ initialTime, timeZone, onSet }: TimeWheelsProps) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const [clock, setClock] = useState(() => clockOf(initialTime));
  const time = localTimeOf(clock);

  return (
    <>
      <View style={styles.wheels}>
        <View style={[styles.band, { backgroundColor: colors.surfaceMuted }]} />
        <Wheel
          label={t('venue.hour')}
          options={hours}
          value={clock.hour}
          onChange={(hour) => setClock((current) => ({ ...current, hour }))}
        />
        <Wheel
          label={t('venue.minute')}
          options={minutes}
          value={clock.minute}
          onChange={(minute) => setClock((current) => ({ ...current, minute }))}
        />
        <Wheel
          label={t('venue.period')}
          options={periods}
          value={clock.period}
          onChange={(period) => setClock((current) => ({ ...current, period }))}
        />
      </View>
      <AppText variant="caption" color="textMuted" align="center">
        {t('venue.timeNote', { zone: timeZone })}
      </AppText>
      <Button label={t('venue.setTime', { time: formatClock(time, i18n.language) })} onPress={() => onSet(time)} />
    </>
  );
}

const styles = StyleSheet.create({
  wheels: { flexDirection: 'row', height: WheelSize.height, paddingHorizontal: Spacing.xl },
  band: {
    position: 'absolute',
    top: (WheelSize.height - WheelSize.item) / 2,
    left: 0,
    right: 0,
    height: WheelSize.item,
    borderRadius: Radius.md,
  },
});
