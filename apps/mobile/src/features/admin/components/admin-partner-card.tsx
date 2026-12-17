import type { AdminPartner } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spacing } from '@/constants/theme';
import { SuspendControl } from '@/features/admin/components/suspend-control';
import { openScreen } from '@/lib/navigation';

export function AdminPartnerCard({ partner }: { partner: AdminPartner }) {
  const { t } = useTranslation();
  const { id, displayName, legalName, contactEmail, contactPhone, taxId, status, reviewNote, cinemas } = partner;

  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="heading">{displayName}</AppText>
        <AppText variant="label" color={status === 'approved' ? 'success' : 'danger'}>
          {t(`work.status.${status}`)}
        </AppText>
      </View>
      <View>
        <AppText>{legalName}</AppText>
        <AppText color="textMuted">{contactEmail}</AppText>
        <AppText color="textMuted">{contactPhone}</AppText>
        {taxId ? <AppText color="textMuted">{t('admin.taxId', { taxId })}</AppText> : null}
        {reviewNote ? <AppText color="textMuted">{t('partner.reason', { reason: reviewNote })}</AppText> : null}
      </View>
      {cinemas.map((cinema) => (
        <View key={cinema.id}>
          <AppText variant="label">{cinema.name}</AppText>
          <AppText variant="caption" color="textMuted">
            {`${cinema.address}, ${cinema.cityName}`}
            {cinema.status === 'inactive' ? ` · ${t('partner.cinemaStatus.inactive')}` : null}
          </AppText>
        </View>
      ))}
      <Button
        variant="secondary"
        icon="add"
        label={t('admin.addCinema')}
        onPress={() => openScreen({ pathname: '/admin/companies/[id]/add-cinema', params: { id } })}
      />
      <SuspendControl partnerId={id} status={status} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.md },
});
