import type { CinemaDay } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { IconButton } from '@/components/ui/icon-button';
import { Spacing } from '@/constants/theme';
import { languageName } from '@/features/movies/format';
import { formatShowTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';

type DayShowCardProps = {
  show: CinemaDay['shows'][number];
  timeZone: string;
  currency: string;
  onRemove: () => void;
};

export function DayShowCard({ show, timeZone, currency, onRemove }: DayShowCardProps) {
  const { t, i18n } = useTranslation();
  const details = [show.screenName, languageName(show.language, t), t(`formats.${show.format}`)].join(' · ');
  const time = (instant: string) => formatShowTime(instant, timeZone, i18n.language);

  return (
    <Card style={styles.card}>
      <View style={styles.text}>
        <View style={styles.times}>
          <AppText variant="subheading" color="accent">
            {time(show.startsAt)}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {t('venue.until', { time: time(show.endsAt) })}
          </AppText>
        </View>
        <AppText variant="label" numberOfLines={2}>
          {show.movieTitle}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {details}
        </AppText>
        <AppText variant="caption">
          {`${t('venue.sold', { sold: show.seatsSold, total: show.seatsTotal })} · ${formatMoney(show.salesMinor, currency, i18n.language)}`}
        </AppText>
      </View>
      {show.canRemove ? <IconButton icon="trash-outline" label={t('venue.removeShow')} onPress={onRemove} /> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  text: { flex: 1, gap: Spacing.xs },
  times: { flexDirection: 'row', alignItems: 'baseline', gap: Spacing.sm },
});
