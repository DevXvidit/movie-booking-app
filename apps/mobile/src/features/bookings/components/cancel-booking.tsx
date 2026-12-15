import type { Booking } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Spacing } from '@/constants/theme';
import { useCancelBooking } from '@/features/bookings/hooks';
import { formatShowDay, formatShowTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';

export function CancelBooking({ booking, until }: { booking: Booking; until: string }) {
  const { t, i18n } = useTranslation();
  const [asking, setAsking] = useState(false);
  const cancel = useCancelBooking();
  const tooLate = cancel.error instanceof ApiError && cancel.error.code === 'too_late_to_cancel';
  const { timeZone } = booking.cinema;

  return (
    <View style={styles.stack}>
      {cancel.isError ? (
        <AppText color="danger" accessibilityLiveRegion="polite">
          {tooLate ? t('booking.tooLate') : t('booking.cancelFailed')}
        </AppText>
      ) : null}
      <Button
        variant="secondary"
        label={t('booking.cancel')}
        loading={cancel.isPending}
        onPress={() => setAsking(true)}
      />
      <AppText variant="caption" color="textMuted" align="center">
        {t('booking.cancelUntil', {
          time: `${formatShowDay(until, timeZone, i18n.language)}, ${formatShowTime(until, timeZone, i18n.language)}`,
        })}
      </AppText>
      <ConfirmDialog
        visible={asking}
        title={t('booking.cancelTitle')}
        message={t('booking.cancelMessage', {
          amount: formatMoney(booking.totalMinor, booking.currency, i18n.language),
        })}
        confirmLabel={t('booking.cancelConfirm')}
        cancelLabel={t('booking.keep')}
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          cancel.mutate(booking.id);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.sm },
});
