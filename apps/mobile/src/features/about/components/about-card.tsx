import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';

export function AboutCard() {
  const { t } = useTranslation();

  return (
    <Card>
      <AppText variant="subheading">{t('about.title')}</AppText>
      <AppText>{t('about.tmdbCredit')}</AppText>
      <AppText variant="caption" color="textMuted">
        {t('about.tmdbNotice')}
      </AppText>
    </Card>
  );
}
