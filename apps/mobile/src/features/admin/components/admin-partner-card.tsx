import type { AdminPartner } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { FormError } from '@/components/ui/form-error';
import { Spacing } from '@/constants/theme';
import { PartnerDecision } from '@/features/admin/components/partner-decision';
import { useReviewCinema } from '@/features/admin/hooks';

export function AdminPartnerCard({ partner }: { partner: AdminPartner }) {
  const { t } = useTranslation();
  const { displayName, legalName, contactEmail, contactPhone, taxId, status, reviewNote, cinemas } = partner;

  return (
    <Card style={styles.card}>
      <View>
        <AppText variant="heading">{displayName}</AppText>
        <AppText variant="label" color={status === 'approved' ? 'success' : 'textMuted'}>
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
        <AdminCinema
          key={cinema.id}
          cinema={cinema}
          canReview={status === 'approved' && cinema.status === 'pending'}
        />
      ))}
      <PartnerDecision partnerId={partner.id} status={status} />
    </Card>
  );
}

type AdminCinemaProps = { cinema: AdminPartner['cinemas'][number]; canReview: boolean };

function AdminCinema({ cinema, canReview }: AdminCinemaProps) {
  const { t } = useTranslation();
  const review = useReviewCinema();
  const { id, name, address, cityName, status } = cinema;

  return (
    <View style={styles.cinema}>
      <AppText variant="label">{name}</AppText>
      <AppText variant="caption" color="textMuted">
        {`${address}, ${cityName} · ${t(`partner.cinemaStatus.${status}`)}`}
      </AppText>
      {canReview ? (
        <>
          <FormError error={review.error} />
          <Button
            label={t('admin.approveCinema', { name })}
            loading={review.isPending}
            onPress={() => review.mutate({ id, approve: true })}
          />
          <Button
            variant="secondary"
            label={t('admin.rejectCinema', { name })}
            loading={review.isPending}
            onPress={() => review.mutate({ id, approve: false })}
          />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.md },
  cinema: { gap: Spacing.sm },
});
