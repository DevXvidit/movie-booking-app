import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import type { HeldSeats } from '@/features/seats/api';
import { useCurrentHold, useReleaseHold, useSecondsLeft } from '@/features/seats/hooks';
import { useShowtime } from '@/features/showtimes/hooks';
import { formatCountdown, formatShowDay, formatShowTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';

const LOW_TIME_SECONDS = 60;

export function CheckoutView({ showtimeId }: { showtimeId: string }) {
  const { t } = useTranslation();
  const { data: hold, isLoading, isError, refetch } = useCurrentHold(showtimeId);
  const secondsLeft = useSecondsLeft(hold?.endsAt);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title={t('checkout.title')} />
      {isLoading ? (
        <Skeleton height={260} accessibilityLabel={t('checkout.loading')} />
      ) : hold && secondsLeft > 0 ? (
        <HeldSeatsSummary hold={hold} secondsLeft={secondsLeft} />
      ) : isError ? (
        <ErrorState message={t('checkout.loadFailed')} onRetry={refetch} />
      ) : (
        <EmptyState
          icon="time-outline"
          title={t('checkout.expiredTitle')}
          message={t('checkout.expiredMessage')}
          actionLabel={t('checkout.pickAgain')}
          onAction={() => leaveCheckout(showtimeId)}
        />
      )}
    </Screen>
  );
}

function leaveCheckout(showtimeId: string) {
  if (router.canGoBack()) router.back();
  else router.replace({ pathname: '/showtimes/[id]/seats', params: { id: showtimeId } });
}

function HeldSeatsSummary({ hold, secondsLeft }: { hold: HeldSeats; secondsLeft: number }) {
  const { t, i18n } = useTranslation();
  const { data: show } = useShowtime(hold.showtimeId);
  const release = useReleaseHold(hold.showtimeId);
  const locale = i18n.language;

  return (
    <View style={styles.stack}>
      <Card style={styles.row}>
        <AppText>{t('checkout.heldFor')}</AppText>
        <AppText
          variant="heading"
          color={secondsLeft <= LOW_TIME_SECONDS ? 'danger' : 'text'}
          accessibilityRole="timer"
          style={styles.timer}>
          {formatCountdown(secondsLeft)}
        </AppText>
      </Card>
      {show ? (
        <Card>
          <AppText variant="heading">{show.movie.title}</AppText>
          <AppText variant="label">
            {`${formatShowDay(show.startsAt, show.cinema.timeZone, locale)}, ${formatShowTime(show.startsAt, show.cinema.timeZone, locale)}`}
          </AppText>
          <AppText color="textMuted">{`${show.cinema.name} · ${show.screenName}`}</AppText>
        </Card>
      ) : null}
      <Card>
        {hold.seats.map((seat) => (
          <View key={seat.id} style={styles.row}>
            <AppText>{`${seat.label} · ${t(`seatTypes.${seat.seatType}`)}`}</AppText>
            <AppText>{formatMoney(seat.priceMinor, hold.currency, locale)}</AppText>
          </View>
        ))}
        <View style={styles.row}>
          <AppText variant="subheading">{t('checkout.total')}</AppText>
          <AppText variant="subheading">{formatMoney(hold.totalMinor, hold.currency, locale)}</AppText>
        </View>
      </Card>
      {release.isError ? (
        <AppText variant="caption" color="danger">
          {t('checkout.releaseFailed')}
        </AppText>
      ) : null}
      <Button
        variant="secondary"
        label={t('checkout.release')}
        loading={release.isPending}
        onPress={() => release.mutate(hold.id, { onSuccess: () => leaveCheckout(hold.showtimeId) })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
  timer: { fontVariant: ['tabular-nums'] },
});
