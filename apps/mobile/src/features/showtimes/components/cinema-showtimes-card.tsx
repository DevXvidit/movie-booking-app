import type { CinemaShowtimes } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Radius, Spacing } from '@/constants/theme';
import { languageName } from '@/features/movies/format';
import { useTheme } from '@/hooks/use-theme';
import { formatShowTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { openScreen } from '@/lib/navigation';

export function CinemaShowtimesCard({ cinema }: { cinema: CinemaShowtimes }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();

  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="subheading">{cinema.name}</AppText>
        <AppText variant="caption" color="textMuted">
          {cinema.address}
        </AppText>
      </View>
      <View style={styles.times}>
        {cinema.showtimes.map((show) => {
          const soldOut = show.seatsLeft === 0;
          return (
            <PressableScale
              key={show.id}
              accessibilityRole="button"
              accessibilityState={{ disabled: soldOut }}
              disabled={soldOut}
              onPress={() => openScreen({ pathname: '/showtimes/[id]', params: { id: show.id } })}
              style={[styles.time, { borderColor: colors.border }]}>
              <AppText variant="label" color={soldOut ? 'textMuted' : 'primary'}>
                {formatShowTime(show.startsAt, cinema.timeZone, i18n.language)}
              </AppText>
              <AppText variant="caption" color="textMuted">
                {`${languageName(show.language, t)} · ${show.format.toUpperCase()}`}
              </AppText>
              <AppText variant="caption" color="textMuted">
                {soldOut
                  ? t('showtimes.soldOut')
                  : t('showtimes.from', { price: formatMoney(show.priceFromMinor, cinema.currency, i18n.language) })}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.md },
  times: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  time: {
    minWidth: 104,
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
});
