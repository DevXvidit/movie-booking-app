import Ionicons from '@expo/vector-icons/Ionicons';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Radius, Spacing } from '@/constants/theme';
import { CastList } from '@/features/movies/components/cast-list';
import { MovieHero } from '@/features/movies/components/movie-hero';
import { useMovie } from '@/features/movies/hooks';
import { useTheme } from '@/hooks/use-theme';

export function MovieDetailsView({ id }: { id: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { data: movie, isPending, isError, error, isRefetching, refetch } = useMovie(id);

  if (isPending) {
    return (
      <Screen edges={[]} bleed>
        <View accessible accessibilityLabel={t('movies.loadingDetails')} style={styles.loading}>
          <Skeleton height={220} radius={0} />
          <View style={styles.section}>
            <Skeleton height={28} width="70%" radius={Radius.sm} />
            <Skeleton height={16} width="40%" radius={Radius.sm} />
            <Skeleton height={96} radius={Radius.md} />
          </View>
        </View>
      </Screen>
    );
  }

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <Screen>
        <View style={styles.backRow}>
          <BackButton />
        </View>
        {notFound ? (
          <EmptyState icon="film-outline" title={t('movies.notFoundTitle')} message={t('movies.notFoundMessage')} />
        ) : (
          <ErrorState message={t('movies.loadFailed')} onRetry={refetch} />
        )}
      </Screen>
    );
  }

  const trailerKey = movie.trailerYoutubeKey;

  return (
    <Screen edges={[]} bleed refreshing={isRefetching} onRefresh={refetch}>
      <MovieHero movie={movie} />
      {trailerKey ? (
        <View style={styles.section}>
          <Pressable
            accessibilityRole="button"
            onPress={() => WebBrowser.openBrowserAsync(`https://www.youtube.com/watch?v=${trailerKey}`)}
            style={({ pressed }) => [styles.trailer, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}>
            <Ionicons name="play-circle" size={22} color={colors.primary} />
            <AppText variant="label" color="primary">
              {t('movies.watchTrailer')}
            </AppText>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.section}>
        <AppText variant="subheading">{t('movies.about')}</AppText>
        <AppText color={movie.overview ? 'text' : 'textMuted'}>{movie.overview || t('movies.noOverview')}</AppText>
      </View>
      {movie.cast.length > 0 ? (
        <View style={styles.castSection}>
          <AppText variant="subheading" style={styles.castTitle}>
            {t('movies.cast')}
          </AppText>
          <CastList cast={movie.cast} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { gap: Spacing.lg },
  section: { gap: Spacing.sm, paddingHorizontal: Spacing.lg },
  castSection: { gap: Spacing.md },
  castTitle: { paddingHorizontal: Spacing.lg },
  backRow: { marginTop: Spacing.lg },
  trailer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
