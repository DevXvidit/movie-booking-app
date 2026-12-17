import { CHECK_IN_OPENS_HOURS, type CheckInResult } from '@movie-booking/shared';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatShowDay, formatShowTime } from '@/lib/dates';

export function CheckInResultCard({ ticket }: { ticket: CheckInResult }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const { result, reference, movieTitle, cinemaName, screenName, startsAt, timeZone, seats, checkedInAt } = ticket;
  const isValid = result === 'valid';
  const color = isValid ? 'success' : 'danger';
  const at = (instant: string) =>
    `${formatShowDay(instant, timeZone, i18n.language)}, ${formatShowTime(instant, timeZone, i18n.language)}`;

  return (
    <Card style={styles.card}>
      <View accessible accessibilityLiveRegion="assertive" style={styles.result}>
        <Ionicons name={isValid ? 'checkmark-circle' : 'close-circle'} size={72} color={colors[color]} />
        <AppText variant="title" color={color} align="center">
          {t(`scan.result.${result}`)}
        </AppText>
        {result === 'already_used' && checkedInAt ? <AppText>{t('scan.usedAt', { time: at(checkedInAt) })}</AppText> : null}
        {result === 'too_early' ? <AppText>{t('scan.opens', { count: CHECK_IN_OPENS_HOURS })}</AppText> : null}
      </View>
      <AppText variant="heading">{t('booking.seats', { count: seats.length, seats: seats.join(', ') })}</AppText>
      <AppText variant="subheading">{movieTitle}</AppText>
      <AppText>{at(startsAt)}</AppText>
      <AppText color="textMuted">{`${cinemaName} · ${screenName}`}</AppText>
      <AppText color="textMuted">{t('booking.reference', { reference })}</AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { padding: Spacing.xl },
  result: { alignItems: 'center', gap: Spacing.xs, paddingBottom: Spacing.md },
});
