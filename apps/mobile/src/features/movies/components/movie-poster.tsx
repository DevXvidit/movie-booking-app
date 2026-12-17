import { tmdbImageUrl, type TmdbImageSize } from '@movie-booking/shared';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type MoviePosterProps = {
  path: string | null;
  size: TmdbImageSize;
  label: string;
  width?: number;
};

export function MoviePoster({ path, size, label, width }: MoviePosterProps) {
  const { colors } = useTheme();
  const uri = tmdbImageUrl(path, size);
  const frame = [styles.poster, width !== undefined && width < 100 ? styles.small : null, { backgroundColor: colors.surfaceMuted }, width ? { width } : styles.fill];

  if (!uri) {
    return (
      <View accessible accessibilityLabel={label} style={[frame, styles.empty]}>
        <Ionicons name="film-outline" size={32} color={colors.textMuted} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri }}
      accessibilityLabel={label}
      contentFit="cover"
      transition={200}
      cachePolicy="memory-disk"
      recyclingKey={uri}
      style={frame}
    />
  );
}

const styles = StyleSheet.create({
  poster: { aspectRatio: 2 / 3, borderRadius: Radius.lg, overflow: 'hidden' },
  small: { borderRadius: Radius.sm },
  fill: { width: '100%' },
  empty: { alignItems: 'center', justifyContent: 'center' },
});
