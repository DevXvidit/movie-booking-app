import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { apiUrl } from '@/api/client';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { useServerHealth } from '@/features/server-status/hooks';

export function ServerStatusCard() {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch } = useServerHealth();

  if (isPending) return <Skeleton height={112} accessibilityLabel={t('serverStatus.checking')} />;
  if (isError) return <ErrorState message={t('serverStatus.unreachable', { url: apiUrl })} onRetry={refetch} />;

  return (
    <Card>
      <AppText variant="subheading">{t('serverStatus.title')}</AppText>
      <StatusRow label={t('serverStatus.api')} up />
      <StatusRow label={t('serverStatus.database')} up={data.database === 'up'} />
    </Card>
  );
}

function StatusRow({ label, up }: { label: string; up: boolean }) {
  const { t } = useTranslation();

  return (
    <View style={styles.row}>
      <AppText color="textMuted">{label}</AppText>
      <AppText variant="label" color={up ? 'success' : 'danger'}>
        {up ? t('serverStatus.up') : t('serverStatus.down')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
