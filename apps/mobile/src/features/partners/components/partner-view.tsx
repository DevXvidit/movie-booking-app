import type { Partner } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { PartnerCinemaCard } from '@/features/partners/components/partner-cinema-card';
import { TeamMenu } from '@/features/partners/components/team-menu';
import { usePartner } from '@/features/partners/hooks';
import { openScreen } from '@/lib/navigation';

export function PartnerView({ partnerId }: { partnerId: string }) {
  const { t } = useTranslation();
  const { data: partner, isError, refetch } = usePartner(partnerId);

  return (
    <Screen onRefresh={() => refetch()}>
      <ScreenHeader
        title={partner?.displayName ?? t('partner.company')}
        subtitle={partner && t(`auth.roles.${partner.myRole}`)}
      />
      {partner ? (
        <PartnerContent partner={partner} />
      ) : isError ? (
        <ErrorState message={t('partner.loadFailed')} onRetry={() => void refetch()} />
      ) : (
        <View accessible accessibilityLabel={t('partner.loading')} style={styles.stack}>
          <Skeleton height={120} />
          <Skeleton height={120} />
        </View>
      )}
    </Screen>
  );
}

function PartnerContent({ partner }: { partner: Partner }) {
  const { t } = useTranslation();
  const { id, status, reviewNote, cinemas, members, myRole } = partner;
  const ownerCanChange = myRole === 'owner' && status === 'approved';

  return (
    <>
      {status === 'approved' ? null : (
        <Card>
          <AppText variant="subheading">{t(`work.status.${status}`)}</AppText>
          <AppText>{t(`partner.notice.${status}`)}</AppText>
          {reviewNote ? <AppText color="textMuted">{t('partner.reason', { reason: reviewNote })}</AppText> : null}
        </Card>
      )}
      <AppText variant="heading">{t('partner.cinemas')}</AppText>
      {cinemas.map((cinema) => (
        <PartnerCinemaCard key={cinema.id} partnerId={id} cinema={cinema} />
      ))}
      {ownerCanChange ? (
        <Button
          variant="secondary"
          label={t('partner.addCinema')}
          onPress={() => openScreen({ pathname: '/partners/[id]/add-cinema', params: { id } })}
        />
      ) : null}
      {myRole === 'owner' ? (
        <TeamMenu partnerId={id} members={members} canChange={ownerCanChange} />
      ) : null}
      {ownerCanChange ? (
        <Button
          variant="secondary"
          label={t('partner.invite')}
          onPress={() => openScreen({ pathname: '/partners/[id]/invite', params: { id } })}
        />
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.md },
});
