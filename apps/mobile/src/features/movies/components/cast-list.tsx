import { tmdbImageUrl, type CastMember } from '@movie-booking/shared';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const PHOTO = 72;

export function CastList({ cast }: { cast: CastMember[] }) {
  const { colors } = useTheme();

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {cast.map((person, index) => {
        const uri = tmdbImageUrl(person.profilePath, 'w185');
        return (
          <View key={`${person.name}-${index}`} style={styles.person}>
            {uri ? (
              <Image source={{ uri }} contentFit="cover" transition={150} style={styles.photo} />
            ) : (
              <View style={[styles.photo, styles.empty, { backgroundColor: colors.surfaceMuted }]}>
                <Ionicons name="person" size={28} color={colors.textMuted} />
              </View>
            )}
            <AppText variant="caption" align="center" numberOfLines={2}>
              {person.name}
            </AppText>
            {person.character ? (
              <AppText variant="caption" color="textMuted" align="center" numberOfLines={1}>
                {person.character}
              </AppText>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: Spacing.md, paddingHorizontal: Spacing.lg },
  person: { width: 84, alignItems: 'center', gap: Spacing.xs },
  photo: { width: PHOTO, height: PHOTO, borderRadius: Radius.pill },
  empty: { alignItems: 'center', justifyContent: 'center' },
});
