import type { ShowtimeDetails } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Spacing } from '@/constants/theme';
import { seatTypeColor } from '@/features/seats/seat-colors';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney } from '@/lib/money';

export function SeatLegend({ show }: { show: ShowtimeDetails }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const items = [
    ...show.prices.map(({ seatType, priceMinor }) => ({
      key: seatType,
      label: `${t(`seatTypes.${seatType}`)} ${formatMoney(priceMinor, show.cinema.currency, i18n.language)}`,
      borderColor: seatTypeColor(seatType, colors),
      backgroundColor: colors.surface,
    })),
    { key: 'selected', label: t('seats.selected'), borderColor: colors.primary, backgroundColor: colors.primary },
    { key: 'taken', label: t('seats.taken'), borderColor: colors.surfaceMuted, backgroundColor: colors.surfaceMuted },
  ];

  return (
    <View style={styles.legend}>
      {items.map(({ key, label, borderColor, backgroundColor }) => (
        <View key={key} style={styles.item}>
          <View style={[styles.swatch, { borderColor, backgroundColor }]} />
          <AppText variant="caption" color="textMuted">
            {label}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: Spacing.lg, rowGap: Spacing.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  swatch: { width: 16, height: 16, borderRadius: 4, borderWidth: 1.5 },
});
