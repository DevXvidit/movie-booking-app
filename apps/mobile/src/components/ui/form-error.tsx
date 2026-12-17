import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { manageErrorMessage } from '@/lib/manage-errors';

export function FormError({ error }: { error: unknown }) {
  const { t } = useTranslation();
  if (!error) return null;
  return (
    <AppText color="danger" accessibilityLiveRegion="polite">
      {manageErrorMessage(error, t)}
    </AppText>
  );
}
