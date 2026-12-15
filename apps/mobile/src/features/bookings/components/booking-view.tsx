import Ionicons from '@expo/vector-icons/Ionicons';
import type { Booking } from '@movie-booking/shared';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PriceRows } from '@/components/ui/price-rows';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { CancelBooking } from '@/features/bookings/components/cancel-booking';
import { TicketQr } from '@/features/bookings/components/ticket-qr';
import { useBooking } from '@/features/bookings/hooks';
import { bookingPriceRows } from '@/features/bookings/price-rows';
import { languageName } from '@/features/movies/format';
import { useTheme } from '@/hooks/use-theme';
import { formatShowDay, formatShowTime } from '@/lib/dates';

const statusIcons = {
  pending_payment: 'time-outline',
  confirmed: 'checkmark-circle',
  cancelled: 'return-down-back-outline',
  refunded: 'return-down-back-outline',
  expired: 'time-outline',
} as const;

export function BookingView({ id, justPaid }: { id: string; justPaid: boolean }) {
  const { t } = useTranslation();
  const { data: booking, isError, refetch } = useBooking(id);

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title={t('booking.title')} />
      {booking ? (
        <BookingSummary booking={booking} justPaid={justPaid} />
      ) : isError ? (
        <ErrorState message={t('booking.loadFailed')} onRetry={refetch} />
      ) : (
        <Skeleton height={360} accessibilityLabel={t('booking.loading')} />
      )}
    </Screen>
  );
}

function BookingSummary({ booking, justPaid }: { booking: Booking; justPaid: boolean }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const { movie, cinema, showtime, status } = booking;
  const locale = i18n.language;

  return (
    <View style={styles.stack}>
      {justPaid || !booking.ticket ? (
        <View style={styles.status} accessibilityLiveRegion="polite">
          <Ionicons
            name={statusIcons[status]}
            size={56}
            color={status === 'confirmed' ? colors.success : colors.textMuted}
          />
          <AppText variant="heading" align="center">
            {t(`booking.status.${status}.title`)}
          </AppText>
          <AppText color="textMuted" align="center">
            {t(`booking.status.${status}.message`)}
          </AppText>
        </View>
      ) : null}
      {booking.ticket ? <TicketQr booking={booking} code={booking.ticket.code} /> : null}
      <Card>
        <AppText variant="heading">{movie.title}</AppText>
        <AppText color="textMuted">
          {[movie.certificate, languageName(showtime.language, t), showtime.format.toUpperCase()]
            .filter(Boolean)
            .join(' · ')}
        </AppText>
        <AppText variant="label">
          {`${formatShowDay(showtime.startsAt, cinema.timeZone, locale)}, ${formatShowTime(showtime.startsAt, cinema.timeZone, locale)}`}
        </AppText>
        <AppText>{`${cinema.name} · ${showtime.screenName}`}</AppText>
        <AppText variant="caption" color="textMuted">
          {cinema.address}
        </AppText>
      </Card>
      <Card>
        <AppText variant="caption" color="textMuted" selectable>
          {t('booking.reference', { reference: booking.reference })}
        </AppText>
        <PriceRows rows={bookingPriceRows(booking, t, locale)} />
      </Card>
      {justPaid ? <Button label={t('booking.done')} onPress={() => router.dismissTo('/tickets')} /> : null}
      {booking.cancellableUntil ? <CancelBooking booking={booking} until={booking.cancellableUntil} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.lg },
  status: { alignItems: 'center', gap: Spacing.sm, paddingVertical: Spacing.lg },
});
