import type { BookingList } from '@movie-booking/shared';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Screen } from '@/components/ui/screen';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { BookingCard } from '@/features/bookings/components/booking-card';
import { useBookings } from '@/features/bookings/hooks';
import { TabHeader } from '@/features/cities/components/tab-header';
import { openScreen } from '@/lib/navigation';
import { useSessionStore } from '@/store/session';

export function TicketsView() {
  const { t } = useTranslation();
  const isLoggedIn = useSessionStore((state) => state.token !== null);

  if (isLoggedIn) return <MyTickets />;
  return (
    <Screen aboveTabBar>
      <TabHeader title={t('tabs.tickets')} />
      <EmptyState
        icon="ticket-outline"
        title={t('tickets.loggedOutTitle')}
        message={t('tickets.loggedOutMessage')}
        actionLabel={t('auth.logIn')}
        onAction={() => openScreen('/login')}
      />
    </Screen>
  );
}

function MyTickets() {
  const { t } = useTranslation();
  const [tab, setTab] = useState<keyof BookingList>('upcoming');
  const { data, isError, refetch } = useBookings();
  const options = [
    { value: 'upcoming', label: t('tickets.upcoming') },
    { value: 'past', label: t('tickets.past') },
  ] as const;

  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  return (
    <Screen aboveTabBar onRefresh={() => refetch()}>
      <TabHeader title={t('tabs.tickets')} />
      <SegmentedControl options={options} value={tab} onChange={setTab} />
      {data ? (
        data[tab].length > 0 ? (
          data[tab].map((booking) => <BookingCard key={booking.id} booking={booking} />)
        ) : (
          <EmptyState
            icon="ticket-outline"
            title={tab === 'upcoming' ? t('tickets.emptyTitle') : t('tickets.emptyPastTitle')}
            message={tab === 'upcoming' ? t('tickets.emptyMessage') : t('tickets.emptyPastMessage')}
          />
        )
      ) : isError ? (
        <ErrorState message={t('tickets.loadFailed')} onRetry={refetch} />
      ) : (
        <View accessible accessibilityLabel={t('tickets.loading')} style={styles.skeleton}>
          <Skeleton height={132} />
          <Skeleton height={132} />
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  skeleton: { gap: Spacing.lg },
});
