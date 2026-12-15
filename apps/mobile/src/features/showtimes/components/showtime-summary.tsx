import type { ShowtimeDetails } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Spacing } from '@/constants/theme';
import { languageName } from '@/features/movies/format';
import { useShowtime } from '@/features/showtimes/hooks';
import { formatShowDay, formatShowTime } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import { openScreen } from '@/lib/navigation';

export function ShowtimeSummaryView({ id }: { id: string }) {
  const { t } = useTranslation();
  const { data: show, isPending, isError, error, isRefetching, refetch } = useShowtime(id);
  const unavailable = error instanceof ApiError && error.status === 404;

  return (
    <Screen refreshing={isRefetching} onRefresh={refetch}>
      <ScreenHeader title={t('showtimes.summaryTitle')} />
      {isPending ? (
        <View accessible accessibilityLabel={t('showtimes.loading')} style={styles.stack}>
          <Skeleton height={190} />
          <Skeleton height={140} />
        </View>
      ) : unavailable ? (
        <EmptyState
          icon="time-outline"
          title={t('showtimes.notFoundTitle')}
          message={t('showtimes.notFoundMessage')}
        />
      ) : isError ? (
        <ErrorState message={t('showtimes.loadFailed')} onRetry={refetch} />
      ) : (
        <ShowtimeCards show={show} />
      )}
    </Screen>
  );
}

function ShowtimeCards({ show }: { show: ShowtimeDetails }) {
  const { t, i18n } = useTranslation();
  const { cinema, movie } = show;
  const locale = i18n.language;
  const tags = [movie.certificate, languageName(show.language, t), show.format.toUpperCase()];

  return (
    <View style={styles.stack}>
      <Card style={styles.card}>
        <View>
          <AppText variant="heading">{movie.title}</AppText>
          <AppText color="textMuted">{tags.filter(Boolean).join(' · ')}</AppText>
        </View>
        <View>
          <AppText variant="subheading">
            {`${formatShowDay(show.startsAt, cinema.timeZone, locale)}, ${formatShowTime(show.startsAt, cinema.timeZone, locale)}`}
          </AppText>
          <AppText variant="caption" color="textMuted">
            {t('showtimes.endsAround', { time: formatShowTime(show.endsAt, cinema.timeZone, locale) })}
          </AppText>
        </View>
        <View>
          <AppText variant="label">{`${cinema.name} · ${show.screenName}`}</AppText>
          <AppText variant="caption" color="textMuted">
            {cinema.address}
          </AppText>
        </View>
      </Card>
      <Card style={styles.card}>
        <View style={styles.row}>
          <AppText variant="subheading">{t('showtimes.prices')}</AppText>
          <AppText variant="caption" color="textMuted">
            {t('showtimes.seatsLeft', { count: show.seatsLeft })}
          </AppText>
        </View>
        {show.prices.map(({ seatType, priceMinor }) => (
          <View key={seatType} style={styles.row}>
            <AppText>{t(`seatTypes.${seatType}`)}</AppText>
            <AppText variant="label">{formatMoney(priceMinor, cinema.currency, locale)}</AppText>
          </View>
        ))}
      </Card>
      <Button
        label={t('showtimes.chooseSeats')}
        onPress={() => openScreen({ pathname: '/showtimes/[id]/seats', params: { id: show.id } })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.lg },
  card: { gap: Spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: Spacing.md },
});
