import { MAX_SEATS_PER_BOOKING, type SeatMap, type ShowtimeDetails } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
import { AppText } from '@/components/ui/app-text';
import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { SeatLegend } from '@/features/seats/components/seat-legend';
import { SeatMapView } from '@/features/seats/components/seat-map';
import { useCurrentHold, useHoldSeats, useSeatMap } from '@/features/seats/hooks';
import { sameSeats, selectionTotal, toggleSeat } from '@/features/seats/selection';
import { useShowtime } from '@/features/showtimes/hooks';
import { formatShowDay, formatShowTime } from '@/lib/dates';
import { selectionTick } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import { openScreen } from '@/lib/navigation';
import { useSessionStore } from '@/store/session';

export function SeatsView({ showtimeId }: { showtimeId: string }) {
  const { t } = useTranslation();
  const show = useShowtime(showtimeId);
  const map = useSeatMap(showtimeId);
  const error = show.error ?? map.error;

  if (show.data && map.data) return <SeatPicker show={show.data} map={map.data} />;

  return (
    <Screen>
      <ScreenHeader title={show.data?.movie.title ?? t('seats.title')} />
      {error instanceof ApiError && error.status === 404 ? (
        <EmptyState icon="time-outline" title={t('showtimes.notFoundTitle')} message={t('showtimes.notFoundMessage')} />
      ) : error ? (
        <ErrorState
          message={t('seats.loadFailed')}
          onRetry={() => {
            void show.refetch();
            void map.refetch();
          }}
        />
      ) : (
        <Skeleton height={380} accessibilityLabel={t('seats.loading')} />
      )}
    </Screen>
  );
}

function SeatPicker({ show, map }: { show: ShowtimeDetails; map: SeatMap }) {
  const { t, i18n } = useTranslation();
  const isLoggedIn = useSessionStore((state) => state.token !== null);
  const currentHold = useCurrentHold(show.id);
  const holdSeats = useHoldSeats(show.id);
  const [picked, setPicked] = useState<string[] | null>(null);

  const heldIds = isLoggedIn ? (currentHold.data?.seats.map((seat) => seat.id) ?? []) : [];
  const ownIds = new Set(holdSeats.isPending ? [...heldIds, ...holdSeats.variables] : heldIds);
  const usable = new Set(
    map.seats.filter((seat) => seat.availability === 'available' || ownIds.has(seat.id)).map((seat) => seat.id),
  );
  const selected = (picked ?? heldIds).filter((id) => usable.has(id));
  const lostSeat = (picked ?? []).some((id) => !usable.has(id));
  const { currency, timeZone, name } = show.cinema;

  const toggle = (seatId: string) => {
    selectionTick();
    setPicked((current) =>
      toggleSeat(
        (current ?? heldIds).filter((id) => usable.has(id)),
        seatId,
      ),
    );
  };

  const proceed = () => {
    if (!isLoggedIn) return openScreen('/login');
    const openCheckout = () => openScreen({ pathname: '/showtimes/[id]/checkout', params: { id: show.id } });
    if (heldIds.length > 0 && sameSeats(selected, heldIds)) return openCheckout();
    holdSeats.mutate(selected, {
      onSuccess: () => {
        setPicked(null);
        openCheckout();
      },
    });
  };

  const holdError = holdSeats.error;
  const message =
    lostSeat || (holdError instanceof ApiError && holdError.code === 'seats_taken')
      ? t('seats.justTaken')
      : holdError
        ? t('seats.holdFailed')
        : null;

  return (
    <Screen
      edges={['top', 'bottom']}
      overlay={
        <BottomBar>
          {message ? (
            <AppText variant="caption" color="danger" accessibilityLiveRegion="polite">
              {message}
            </AppText>
          ) : null}
          {selected.length > 0 ? (
            <>
              <View style={styles.total}>
                <AppText color="textMuted">
                  {t(selected.length === MAX_SEATS_PER_BOOKING ? 'seats.countMax' : 'seats.count', {
                    count: selected.length,
                  })}
                </AppText>
                <AppText variant="heading">
                  {formatMoney(selectionTotal(map.seats, selected, show.prices), currency, i18n.language)}
                </AppText>
              </View>
              <Button
                label={isLoggedIn ? t('seats.proceed') : t('seats.logInToProceed')}
                loading={holdSeats.isPending}
                onPress={proceed}
              />
            </>
          ) : (
            <AppText color="textMuted" align="center">
              {t('seats.pickSome', { count: MAX_SEATS_PER_BOOKING })}
            </AppText>
          )}
        </BottomBar>
      }>
      <ScreenHeader
        title={show.movie.title}
        subtitle={`${name} · ${formatShowDay(show.startsAt, timeZone, i18n.language)}, ${formatShowTime(show.startsAt, timeZone, i18n.language)}`}
      />
      <SeatLegend show={show} />
      <SeatMapView map={map} selectedIds={new Set(selected)} ownIds={ownIds} onToggle={toggle} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  total: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
});
