import { MAX_SHOW_DAYS_AHEAD, type CinemaDay, type PartnerCinema } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PriceRows } from '@/components/ui/price-rows';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { usePartner } from '@/features/partners/hooks';
import { DateStrip } from '@/features/showtimes/components/date-strip';
import { DayShowCard } from '@/features/venues/components/day-show-card';
import { useCinemaDay } from '@/features/venues/hooks';
import { nextLocalDates } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { openScreen } from '@/lib/navigation';

export function CinemaDayView({ partnerId, cinemaId }: { partnerId: string; cinemaId: string }) {
  const { t } = useTranslation();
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
          <Skeleton height={72} />
          <Skeleton height={140} />
        </View>
      );
    }
    const date = chosenDate ?? day.data.today;
    return (
      <>
        {cinema.screens.length > 0 ? (
          <>
            <DateStrip dates={nextLocalDates(day.data.today, MAX_SHOW_DAYS_AHEAD)} value={date} onChange={setChosenDate} />
            <Button
              icon="add"
              label={t('venue.addShow')}
              onPress={() =>
                openScreen({ pathname: '/partners/[id]/cinemas/[cinemaId]/add-show', params: { ...params, date } })
              }
            />
          </>
        ) : null}
        <DayContent day={day.data} cinema={cinema} />
        <Button
          variant="secondary"
          label={t('venue.addScreen')}
          onPress={() => openScreen({ pathname: '/partners/[id]/cinemas/[cinemaId]/add-screen', params })}
        />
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

function DayContent({ day, cinema }: { day: CinemaDay; cinema: PartnerCinema }) {
  const { t, i18n } = useTranslation();
  if (cinema.screens.length === 0) {
    return <EmptyState icon="easel-outline" title={t('venue.noScreensTitle')} message={t('venue.noScreensMessage')} />;
  }
  if (day.shows.length === 0) {
    return <EmptyState icon="calendar-outline" title={t('venue.emptyTitle')} message={t('venue.emptyMessage')} />;
  }
  const sum = (key: 'seatsSold' | 'salesMinor' | 'commissionMinor') =>
    day.shows.reduce((total, show) => total + show[key], 0);
  const money = (amount: number) => formatMoney(amount, day.currency, i18n.language);

  return (
    <>
      <Card>
        <AppText variant="subheading">{t('venue.sales')}</AppText>
        <PriceRows
          rows={[
            { label: t('venue.seatsSold'), price: String(sum('seatsSold')) },
            { label: t('venue.ticketSales'), price: money(sum('salesMinor')) },
            { label: t('venue.commission'), price: money(sum('commissionMinor')) },
            { label: t('venue.earned'), price: money(sum('salesMinor') - sum('commissionMinor')), strong: true },
          ]}
        />
      </Card>
      {day.shows.map((show) => (
        <DayShowCard key={show.id} show={show} timeZone={day.timeZone} currency={day.currency} />
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.lg },
});
