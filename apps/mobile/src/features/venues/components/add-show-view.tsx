import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { usePartner } from '@/features/partners/hooks';
import { AddShowForm } from '@/features/venues/components/add-show-form';
import { useCinemaDay } from '@/features/venues/hooks';

type AddShowViewProps = { partnerId: string; cinemaId: string; date?: string };

export function AddShowView({ partnerId, cinemaId, date }: AddShowViewProps) {
  const { t } = useTranslation();
  const partner = usePartner(partnerId);
  const day = useCinemaDay(cinemaId, date);
  const cinema = partner.data?.cinemas.find(({ id }) => id === cinemaId);

  return (
    <Screen>
      <ScreenHeader title={t('venue.addShow')} subtitle={cinema?.name} />
      {cinema && day.data ? (
        <AddShowForm
          cinema={cinema}
          today={day.data.today}
          initialDate={date ?? day.data.today}
          timeZone={day.data.timeZone}
          currency={day.data.currency}
        />
      ) : partner.isError || day.isError || (partner.data && !cinema) ? (
        <ErrorState
          message={t('venue.loadFailed')}
          onRetry={() => {
            void partner.refetch();
            void day.refetch();
          }}
        />
      ) : (
        <Skeleton height={300} accessibilityLabel={t('venue.loading')} />
      )}
    </Screen>
  );
}
