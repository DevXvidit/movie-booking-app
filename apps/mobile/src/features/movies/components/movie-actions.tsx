import type { MovieDetails } from '@movie-booking/shared';
import * as WebBrowser from 'expo-web-browser';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
import { openScreen } from '@/lib/navigation';

export function MovieActions({ movie }: { movie: MovieDetails }) {
  const { t } = useTranslation();
  const trailerKey = movie.trailerYoutubeKey;
  if (!movie.isNowShowing && !trailerKey) return null;

  return (
    <View style={styles.actions}>
      {movie.isNowShowing ? (
        <Button
          icon="ticket-outline"
          label={t('movies.bookTickets')}
          onPress={() => openScreen({ pathname: '/movies/[id]/showtimes', params: { id: movie.id } })}
        />
      ) : null}
      {trailerKey ? (
        <Button
          icon="play"
          variant={movie.isNowShowing ? 'secondary' : 'primary'}
          label={t('movies.watchTrailer')}
          onPress={() => void WebBrowser.openBrowserAsync(`https://www.youtube.com/watch?v=${trailerKey}`)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: Spacing.md, paddingHorizontal: Spacing.lg },
});
