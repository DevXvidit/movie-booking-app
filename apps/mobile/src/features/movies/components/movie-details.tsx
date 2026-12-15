import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, useAnimatedScrollHandler, useSharedValue } from 'react-native-reanimated';
import { useTranslation } from 'react-i18next';

import { ApiError } from '@/api/client';
import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { Screen } from '@/components/ui/screen';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, ErrorState } from '@/components/ui/state-views';
import { Duration } from '@/constants/motion';
import { Radius, Spacing } from '@/constants/theme';
import { CastList } from '@/features/movies/components/cast-list';
import { MovieActions } from '@/features/movies/components/movie-actions';
import { MovieHero } from '@/features/movies/components/movie-hero';
import { MovieTopBar } from '@/features/movies/components/movie-top-bar';
import { useMovie } from '@/features/movies/hooks';

const contentFadeIn = FadeIn.duration(Duration.fade);

export function MovieDetailsView({ id }: { id: string }) {
  const { t } = useTranslation();
  const { width } = useWindowDimensions();
  const backdropHeight = Math.round((width * 9) / 16);
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.set(event.contentOffset.y);
  });
  const { data: movie, isPending, isError, error, isRefetching, refetch } = useMovie(id);

  if (isPending) {
    return (
      <Screen edges={[]} bleed>
        <View accessible accessibilityLabel={t('movies.loadingDetails')} style={styles.loading}>
          <Skeleton height={backdropHeight} radius={0} />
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

  return (
    <Screen
      edges={[]}
      bleed
      refreshing={isRefetching}
      onRefresh={refetch}
      onScroll={onScroll}
      overlay={<MovieTopBar title={movie.title} scrollY={scrollY} showAfter={backdropHeight} />}>
      <MovieHero movie={movie} scrollY={scrollY} backdropHeight={backdropHeight} />
      <Animated.View entering={contentFadeIn} style={styles.body}>
        <MovieActions movie={movie} />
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
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { gap: Spacing.lg },
  body: { gap: Spacing.xl },
  section: { gap: Spacing.sm, paddingHorizontal: Spacing.lg },
  castSection: { gap: Spacing.md },
  castTitle: { paddingHorizontal: Spacing.lg },
  backRow: { marginTop: Spacing.lg },
});
