import type { AdminPartner } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { AdminPartnerCard } from '@/features/admin/components/admin-partner-card';
import { useAdminPartners } from '@/features/admin/hooks';
import { openScreen } from '@/lib/navigation';

const needsReview = ({ status, cinemas }: AdminPartner) =>
  status === 'pending' || (status === 'approved' && cinemas.some((cinema) => cinema.status === 'pending'));

export function AdminView() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<'requests' | 'companies'>('requests');
  const { data, isError, refetch } = useAdminPartners();
  const shown = tab === 'requests' ? data?.filter(needsReview) : data;

  return (
    <Screen onRefresh={() => refetch()}>
      <ScreenHeader title={t('admin.title')} />
      <Button icon="add" label={t('admin.addCompany')} onPress={() => openScreen('/admin/add-company')} />
      <SegmentedControl
        options={[
          { value: 'requests', label: t('admin.requests') },
          { value: 'companies', label: t('admin.companies') },
        ]}
        value={tab}
        onChange={setTab}
      />
      {shown ? (
        shown.length > 0 ? (
          shown.map((partner) => <AdminPartnerCard key={partner.id} partner={partner} />)
        ) : (
          <EmptyState
            icon="checkmark-done-outline"
            title={tab === 'requests' ? t('admin.emptyTitle') : t('admin.noCompanies')}
            message={t('admin.emptyMessage')}
          />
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
