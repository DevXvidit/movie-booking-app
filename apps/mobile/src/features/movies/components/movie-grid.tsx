import type { MovieListStatus, MovieSummary } from '@movie-booking/shared';
import { StyleSheet, View } from 'react-native';

import { Skeleton } from '@/components/ui/skeleton';
import { Radius, Spacing } from '@/constants/theme';
import { MovieCard } from '@/features/movies/components/movie-card';

const COLUMNS = 2;

function rows<T>(items: T[]): { item: T; index: number }[][] {
  const result: { item: T; index: number }[][] = [];
  for (let start = 0; start < items.length; start += COLUMNS) {
    result.push(items.slice(start, start + COLUMNS).map((item, offset) => ({ item, index: start + offset })));
  }
  return result;
}

export function MovieGrid({ movies, status }: { movies: MovieSummary[]; status: MovieListStatus }) {
  return (
    <View style={styles.grid}>
      {rows(movies).map((row) => (
        <View key={row.map(({ item }) => item.id).join()} style={styles.row}>
          {row.map(({ item, index }) => (
            <MovieCard key={item.id} movie={item} status={status} index={index} />
          ))}
          {row.length < COLUMNS ? <View style={styles.cell} /> : null}
        </View>
      ))}
    </View>
  );
}

export function MovieGridSkeleton({ label }: { label: string }) {
  return (
    <View accessible accessibilityLabel={label} style={styles.grid}>
      {[0, 1].map((row) => (
        <View key={row} style={styles.row}>
          {[0, 1].map((cell) => (
            <View key={cell} style={styles.cell}>
              <Skeleton height={240} radius={Radius.md} />
              <Skeleton height={16} width="80%" radius={Radius.sm} />
              <Skeleton height={12} width="50%" radius={Radius.sm} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: Spacing.xl },
  row: { flexDirection: 'row', gap: Spacing.lg },
  cell: { flex: 1, gap: Spacing.sm },
});
