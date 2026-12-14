import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { EmptyState } from '@/components/ui/state-views';

export default function TicketsScreen() {
  const { t } = useTranslation();

  return (
    <Screen title={t('tabs.tickets')}>
      <EmptyState icon="ticket-outline" title={t('tickets.emptyTitle')} message={t('tickets.emptyMessage')} />
    </Screen>
  );
}
