import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { AboutCard } from '@/features/about/components/about-card';
import { AccountCard } from '@/features/auth/components/account-card';
import { ServerStatusCard } from '@/features/server-status/components/server-status-card';

export default function ProfileScreen() {
  const { t } = useTranslation();

  return (
    <Screen title={t('tabs.profile')}>
      <AccountCard />
      <ServerStatusCard />
      <AboutCard />
    </Screen>
  );
}
