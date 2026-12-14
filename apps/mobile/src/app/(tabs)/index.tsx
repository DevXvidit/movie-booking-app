import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { EmptyState } from '@/components/ui/state-views';

export default function MoviesScreen() {
  const { t } = useTranslation();

  return (
    <Screen title={t('tabs.movies')}>
      <EmptyState icon="film-outline" title={t('movies.emptyTitle')} message={t('movies.emptyMessage')} />
    </Screen>
  );
}
