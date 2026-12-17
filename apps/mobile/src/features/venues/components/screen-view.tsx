import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { usePartner } from '@/features/partners/hooks';
import { ScreenForm } from '@/features/venues/components/screen-form';
import { useScreen } from '@/features/venues/hooks';

type ScreenViewProps = { partnerId: string; cinemaId: string; screenId: string };

export function ScreenView({ partnerId, cinemaId, screenId }: ScreenViewProps) {
  const { t } = useTranslation();
  const screen = useScreen(cinemaId, screenId);
  const cinema = usePartner(partnerId).data?.cinemas.find(({ id }) => id === cinemaId);
  const isGone = screen.error instanceof ApiError && screen.error.code === 'screen_not_found';

  return (
    <Screen>
      <ScreenHeader title={screen.data?.name ?? t('venue.manageScreen')} subtitle={cinema?.name} />
      {screen.data && cinema ? (
        <ScreenForm
          cinemaId={cinemaId}
          screen={screen.data}
          otherScreens={cinema.screens.filter(({ id }) => id !== screenId)}
        />
      ) : screen.isError ? (
        <ErrorState
          message={isGone ? t('manageErrors.screen_not_found') : t('venue.loadFailed')}
          onRetry={isGone ? undefined : () => void screen.refetch()}
        />
      ) : (
        <Skeleton height={320} accessibilityLabel={t('venue.loading')} />
      )}
    </Screen>
  );
}
