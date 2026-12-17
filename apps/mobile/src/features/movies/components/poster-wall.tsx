import { StyleSheet, View } from 'react-native';

import { Gradients, Spacing } from '@/constants/theme';
import { MoviePoster } from '@/features/movies/components/movie-poster';
import { usePopularMovies } from '@/features/movies/hooks';

const COLUMNS = 4;
const ROWS = 3;

export function PosterWall({ height }: { height: number }) {
  const { data } = usePopularMovies();
  const available = (data ?? []).flatMap(({ posterPath }) => (posterPath ? [posterPath] : []));
  const posters = Array.from({ length: COLUMNS * ROWS }, (_, index) => available[index % available.length] ?? null);

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.frame, { height }]}>
      <View style={styles.wall}>
        {Array.from({ length: COLUMNS }, (_, column) => (
          <View key={column} style={[styles.column, column % 2 === 1 && styles.lowered]}>
            {posters
              .filter((_path, index) => index % COLUMNS === column)
              .map((path, row) => (
                <MoviePoster key={row} path={path} size="w342" label="" />
              ))}
          </View>
        ))}
      </View>
      <View style={styles.fade} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  wall: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginHorizontal: -Spacing.xxl,
    marginTop: -Spacing.xxl * 2,
    transform: [{ rotate: '-6deg' }],
  },
  column: { flex: 1, gap: Spacing.md },
  lowered: { marginTop: Spacing.xxl * 1.5 },
  fade: { ...StyleSheet.absoluteFill, backgroundImage: Gradients.wallFade },
});
