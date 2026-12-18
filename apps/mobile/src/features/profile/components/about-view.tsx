import Constants from 'expo-constants';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';

export function AboutView() {
  const { t } = useTranslation();

  return (
    <Screen>
      <ScreenHeader title={t('about.title')} />
      <Card>
        <AppText variant="subheading">{Constants.expoConfig?.name}</AppText>
        <AppText color="textMuted">{t('about.appMessage')}</AppText>
      </Card>
      <Card>
        <AppText variant="subheading">{t('about.tmdbCredit')}</AppText>
        <AppText color="textMuted">{t('about.tmdbNotice')}</AppText>
      </Card>
    </Screen>
  );
}
