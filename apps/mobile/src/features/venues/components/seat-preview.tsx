import { seatTypes, type ScreenDetails, type SeatType } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { seatTypeColor } from '@/features/seats/seat-colors';
import { useTheme } from '@/hooks/use-theme';

const HEIGHT = 200;
const SCREEN_SPACE = 2;
const SIDE = 0.4;
const CORNER = 0.2;

const seatShape = (col: number, row: number) =>
  `M${col + 0.1 + CORNER} ${row + SCREEN_SPACE}h${SIDE}q${CORNER} 0 ${CORNER} ${CORNER}v${SIDE}q0 ${CORNER} -${CORNER} ${CORNER}h-${SIDE}q-${CORNER} 0 -${CORNER} -${CORNER}v-${SIDE}q0 -${CORNER} ${CORNER} -${CORNER}z`;

type SeatPreviewProps = { layout: Pick<ScreenDetails, 'gridRows' | 'gridCols' | 'seats'> };

export function SeatPreview({ layout: { gridRows, gridCols, seats } }: SeatPreviewProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const seatsOf = (type: SeatType) => seats.filter(({ seatType }) => seatType === type);
  const shown = seatTypes.filter((type) => seatsOf(type).length > 0);
  const first = seats[0]?.rowLabel ?? '';
  const last = seats.at(-1)?.rowLabel ?? '';
  const summary =
    first === last
      ? t('venue.seatTotalOneRow', { first, count: seats.length })
      : t('venue.seatTotal', { first, last, count: seats.length });

  return (
    <View accessible accessibilityLabel={summary} style={[styles.panel, { backgroundColor: colors.surface }]}>
      <AppText variant="caption" color="textMuted" align="center">
        {t('seats.screenThisWay')}
      </AppText>
      <Svg width="100%" height={HEIGHT} viewBox={`0 0 ${gridCols} ${gridRows + SCREEN_SPACE}`}>
        <Path
          d={`M${gridCols * 0.15} 0.9Q${gridCols / 2} 0.1 ${gridCols * 0.85} 0.9`}
          stroke={colors.textMuted}
          strokeWidth={0.2}
          strokeLinecap="round"
          fill="none"
        />
        {shown.map((type) => (
          <Path
            key={type}
            d={seatsOf(type)
              .map(({ gridCol, gridRow }) => seatShape(gridCol, gridRow))
              .join('')}
            fill={seatTypeColor(type, colors)}
          />
        ))}
      </Svg>
      <View style={styles.legend}>
        {shown.map((type) => (
          <View key={type} style={styles.item}>
            <View style={[styles.swatch, { backgroundColor: seatTypeColor(type, colors) }]} />
            <AppText variant="caption" color="textMuted">
              {`${t(`seatTypes.${type}`)} ${seatsOf(type).length}`}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="label" align="center">
        {summary}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { gap: Spacing.md, padding: Spacing.lg, borderRadius: Radius.lg },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: Spacing.lg, rowGap: Spacing.xs },
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  swatch: { width: 12, height: 12, borderRadius: 3 },
});
