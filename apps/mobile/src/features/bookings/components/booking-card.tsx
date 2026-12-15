import type { Booking } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Radius, Spacing } from '@/constants/theme';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { useTheme } from '@/hooks/use-theme';
import { formatShowDay, formatShowTime } from '@/lib/dates';
import { openScreen } from '@/lib/navigation';

export function BookingCard({ booking }: { booking: Booking }) {
  const { t, i18n } = useTranslation();
  const { colors } = useTheme();
  const { movie, cinema, showtime, seats, status } = booking;
  const locale = i18n.language;

  return (
    <PressableScale
      accessibilityRole="button"
      onPress={() => openScreen({ pathname: '/bookings/[id]', params: { id: booking.id } })}
      style={[styles.card, { backgroundColor: colors.surface }]}>
      <MoviePoster path={movie.posterPath} size="w185" label={t('movies.posterOf', { title: movie.title })} width={72} />
      <View style={styles.text}>
        <AppText variant="subheading" numberOfLines={2}>
          {movie.title}
        </AppText>
        <AppText variant="label">
          {`${formatShowDay(showtime.startsAt, cinema.timeZone, locale)}, ${formatShowTime(showtime.startsAt, cinema.timeZone, locale)}`}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {`${cinema.name} · ${showtime.screenName}`}
        </AppText>
        <AppText variant="caption" color="textMuted">
          {t('booking.seats', { count: seats.length, seats: seats.map(({ label }) => label).join(', ') })}
        </AppText>
        {status === 'cancelled' || status === 'refunded' ? (
          <AppText variant="caption" color="danger">
            {t(`booking.badge.${status}`)}
          </AppText>
        ) : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.lg },
  text: { flex: 1, gap: Spacing.xs },
});
