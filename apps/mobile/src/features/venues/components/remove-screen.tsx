import type { ScreenDetails } from '@movie-booking/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormError } from '@/components/ui/form-error';
import { useRemoveScreen } from '@/features/venues/hooks';
import { closeScreen } from '@/lib/navigation';

export function RemoveScreen({ cinemaId, screen }: { cinemaId: string; screen: ScreenDetails }) {
  const { t } = useTranslation();
  const [isAsking, setIsAsking] = useState(false);
  const remove = useRemoveScreen(cinemaId, screen.id);
  const { name, upcomingShows, soldShows } = screen;

  if (soldShows > 0) return <AppText color="textMuted">{t('venue.screenSold', { count: soldShows })}</AppText>;

  const message = [
    upcomingShows > 0 ? t('venue.removeScreenShows', { count: upcomingShows }) : null,
    t('venue.removeScreenMessage'),
  ];
  return (
    <>
      <FormError error={remove.error} />
      <Button
        variant="danger"
        icon="trash-outline"
        label={t('venue.removeScreen')}
        loading={remove.isPending}
        onPress={() => setIsAsking(true)}
      />
      <ConfirmDialog
        visible={isAsking}
        title={t('venue.removeScreenTitle', { name })}
        message={message.filter(Boolean).join(' ')}
        confirmLabel={t('venue.removeScreen')}
        cancelLabel={t('venue.keepScreen')}
        onConfirm={() => {
          setIsAsking(false);
          remove.mutate(undefined, { onSuccess: () => closeScreen() });
        }}
        onCancel={() => setIsAsking(false)}
      />
    </>
  );
}
