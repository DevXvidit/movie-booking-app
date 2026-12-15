import type { Booking } from '@movie-booking/shared';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const LARGEST = 240;

export function TicketQr({ booking, code }: { booking: Booking; code: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();

  return (
    <Card style={styles.card}>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t('booking.qrLabel', { reference: booking.reference })}
        style={[styles.code, { backgroundColor: colors.qrBackground }]}>
        <QRCode
          value={code}
          size={Math.min(LARGEST, width * 0.55)}
          color={colors.qrForeground}
          backgroundColor={colors.qrBackground}
          ecl="M"
        />
      </View>
      <AppText variant="heading" align="center">
        {booking.seats.map(({ label }) => label).join(', ')}
      </AppText>
      <AppText variant="caption" color="textMuted" align="center">
        {booking.ticket?.checkedInAt ? t('booking.used') : t('booking.showAtDoor')}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: Spacing.md },
  code: { padding: Spacing.lg, borderRadius: Radius.md },
});
