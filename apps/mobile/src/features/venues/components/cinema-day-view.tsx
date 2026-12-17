import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { usePartner } from '@/features/partners/hooks';
import { DayShows } from '@/features/venues/components/day-shows';
import { ScreensMenu } from '@/features/venues/components/screens-menu';
import { ShowDateField } from '@/features/venues/components/show-date-field';
import { useCinemaDay } from '@/features/venues/hooks';
import { openScreen } from '@/lib/navigation';

const sections = ['shows', 'screens'] as const;

export function CinemaDayView({ partnerId, cinemaId }: { partnerId: string; cinemaId: string }) {
  const { t } = useTranslation();
  const [section, setSection] = useState<(typeof sections)[number]>('shows');
  const [chosenDate, setChosenDate] = useState<string>();
  const partner = usePartner(partnerId);
  const day = useCinemaDay(cinemaId, chosenDate);
  const cinema = partner.data?.cinemas.find(({ id }) => id === cinemaId);
  const params = { id: partnerId, cinemaId };

  const refresh = () => Promise.all([partner.refetch(), day.refetch()]);

  const renderContent = () => {
    if (partner.isError || day.isError || (partner.data && !cinema)) {
      return <ErrorState message={t('venue.loadFailed')} onRetry={() => void refresh()} />;
    }
    if (!cinema || !day.data) {
      return (
        <View accessible accessibilityLabel={t('venue.loading')} style={styles.stack}>
          <Skeleton height={52} />
          <Skeleton height={130} />
          <Skeleton height={140} />
        </View>
      );
    }
    const date = chosenDate ?? day.data.today;
    const addScreen = () => openScreen({ pathname: '/partners/[id]/cinemas/[cinemaId]/add-screen', params });
    const addShow = () =>
      openScreen({ pathname: '/partners/[id]/cinemas/[cinemaId]/add-show', params: { ...params, date } });
    if (cinema.screens.length === 0) {
      return (
        <EmptyState
          icon="easel-outline"
          title={t('venue.noScreensTitle')}
          message={t('venue.noScreensMessage')}
          actionLabel={t('venue.addScreen')}
          onAction={addScreen}
        />
      );
    }
    return (
      <>
        <SegmentedControl
          options={sections.map((value) => ({ value, label: t(`venue.${value}`) }))}
          value={section}
          onChange={setSection}
        />
        {section === 'screens' ? (
          <ScreensMenu
            screens={cinema.screens}
            onOpen={(screenId) =>
              openScreen({
                pathname: '/partners/[id]/cinemas/[cinemaId]/screens/[screenId]',
                params: { ...params, screenId },
              })
            }
            onAdd={addScreen}
          />
        ) : (
          <>
            <ShowDateField today={day.data.today} value={date} onChange={setChosenDate} />
            {day.data.shows.length === 0 ? (
              <EmptyState
                icon="calendar-outline"
                title={t('venue.emptyTitle')}
                message={t('venue.emptyMessage')}
                actionLabel={t('venue.addShow')}
                onAction={addShow}
              />
            ) : (
              <>
                <Button icon="add" label={t('venue.addShow')} onPress={addShow} />
                <DayShows cinemaId={cinemaId} day={day.data} />
              </>
            )}
          </>
        )}
      </>
    );
  };

  return (
    <Screen onRefresh={refresh}>
      <ScreenHeader title={cinema?.name ?? t('partner.cinemas')} subtitle={cinema?.cityName} />
      {renderContent()}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.lg },
});
