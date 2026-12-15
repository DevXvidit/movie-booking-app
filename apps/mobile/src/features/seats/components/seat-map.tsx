import type { MapSeat, SeatMap } from '@movie-booking/shared';
import { memo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { seatTypeColor } from '@/features/seats/seat-colors';
import { useTheme } from '@/hooks/use-theme';

const CELL = 40;
const SEAT = 34;

type SeatMapViewProps = {
  map: SeatMap;
  selectedIds: ReadonlySet<string>;
  ownIds: ReadonlySet<string>;
  onToggle: (seatId: string) => void;
};

export function SeatMapView({ map, selectedIds, ownIds, onToggle }: SeatMapViewProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [viewport, setViewport] = useState(0);
  const firstRow = Math.min(...map.seats.map((seat) => seat.gridRow));
  const firstCol = Math.min(...map.seats.map((seat) => seat.gridCol));
  const width = map.gridCols * CELL;
  const height = map.gridRows * CELL;
  const rowLabels = new Map(map.seats.map((seat) => [seat.gridRow, seat.rowLabel]));

  return (
    <View style={styles.hall}>
      <View style={styles.screen}>
        <View style={[styles.screenLine, { backgroundColor: colors.textMuted }]} />
        <AppText variant="caption" color="textMuted">
          {t('seats.screenThisWay')}
        </AppText>
      </View>
      <View style={styles.row}>
        <View style={[styles.labels, { height }]}>
          {[...rowLabels].map(([gridRow, label]) => (
            <View key={gridRow} style={[styles.rowLabel, { top: (gridRow - firstRow) * CELL }]}>
              <AppText variant="caption" color="textMuted">
                {label}
              </AppText>
            </View>
          ))}
        </View>
        <ScrollView
          key={viewport > 0 ? 'ready' : 'measuring'}
          horizontal
          persistentScrollbar
          onLayout={(event) => setViewport(event.nativeEvent.layout.width)}
          contentOffset={{ x: Math.max(0, (width - viewport) / 2), y: 0 }}
          contentContainerStyle={styles.centered}>
          <View style={{ width, height }}>
            {map.seats.map((seat) => (
              <Seat
                key={seat.id}
                seat={seat}
                left={(seat.gridCol - firstCol) * CELL}
                top={(seat.gridRow - firstRow) * CELL}
                selected={selectedIds.has(seat.id)}
                taken={seat.availability === 'taken' && !ownIds.has(seat.id)}
                onToggle={onToggle}
              />
            ))}
          </View>
        </ScrollView>
      </View>
      {viewport > 0 && width > viewport ? (
        <AppText variant="caption" color="textMuted" align="center">
          {t('seats.swipeForMore')}
        </AppText>
      ) : null}
    </View>
  );
}

type SeatProps = {
  seat: MapSeat;
  left: number;
  top: number;
  selected: boolean;
  taken: boolean;
  onToggle: (seatId: string) => void;
};

const Seat = memo(function Seat({ seat, left, top, selected, taken, onToggle }: SeatProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const typeColor = seatTypeColor(seat.seatType, colors);
  const label = t('seats.seatLabel', { seat: `${seat.rowLabel}${seat.number}`, type: t(`seatTypes.${seat.seatType}`) });

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={taken ? `${label}, ${t('seats.taken')}` : label}
      accessibilityState={{ checked: selected, disabled: taken }}
      disabled={taken}
      onPress={() => onToggle(seat.id)}
      style={[styles.cell, { left, top }]}>
      <View
        style={[
          styles.seat,
          taken
            ? { backgroundColor: colors.surfaceMuted, borderColor: colors.surfaceMuted }
            : { backgroundColor: selected ? colors.primary : colors.surface, borderColor: selected ? colors.primary : typeColor },
        ]}>
        <AppText
          variant="caption"
          maxFontSizeMultiplier={1.2}
          color={taken ? 'textMuted' : selected ? 'onPrimary' : 'text'}
          style={taken && styles.takenNumber}>
          {seat.number}
        </AppText>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  hall: { gap: Spacing.lg },
  screen: { alignItems: 'center', gap: Spacing.xs },
  screenLine: { width: '70%', height: 4, borderRadius: Radius.pill, opacity: 0.5 },
  row: { flexDirection: 'row', gap: Spacing.xs },
  labels: { width: 20 },
  rowLabel: { position: 'absolute', height: CELL, justifyContent: 'center' },
  centered: { flexGrow: 1, justifyContent: 'center' },
  cell: { position: 'absolute', width: CELL, height: CELL, alignItems: 'center', justifyContent: 'center' },
  seat: {
    width: SEAT,
    height: SEAT,
    borderRadius: Radius.sm,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  takenNumber: { opacity: 0.4 },
});
