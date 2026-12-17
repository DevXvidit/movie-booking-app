import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { AdminPartnerCard } from '@/features/admin/components/admin-partner-card';
import { useAdminPartners } from '@/features/admin/hooks';
import { openScreen } from '@/lib/navigation';

export function AdminView() {
  const { t } = useTranslation();
  const { data: partners, isError, refetch } = useAdminPartners();

  return (
    <Screen onRefresh={() => refetch()}>
      <ScreenHeader title={t('admin.title')} />
      <Button icon="add" label={t('admin.addCompany')} onPress={() => openScreen('/admin/add-company')} />
      {partners ? (
        partners.length > 0 ? (
          partners.map((partner) => <AdminPartnerCard key={partner.id} partner={partner} />)
        ) : (
          <EmptyState icon="business-outline" title={t('admin.emptyTitle')} message={t('admin.emptyMessage')} />
        )
      ) : isError ? (
        <ErrorState message={t('admin.loadFailed')} onRetry={() => void refetch()} />
      ) : (
        <View accessible accessibilityLabel={t('admin.loading')} style={styles.stack}>
          <Skeleton height={200} />
          <Skeleton height={200} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.lg },
});
