import { useTranslation } from 'react-i18next';

import { IconButton } from '@/components/ui/icon-button';
import { closeScreen } from '@/lib/navigation';

export function BackButton({ overImage }: { overImage?: boolean }) {
  const { t } = useTranslation();
  return (
    <IconButton
      icon="arrow-back"
      label={t('common.back')}
      overImage={overImage}
      onPress={() => closeScreen()}
    />
  );
}
