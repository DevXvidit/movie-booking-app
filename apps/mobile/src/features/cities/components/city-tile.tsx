import type { CustomerCity } from '@movie-booking/shared';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type CityTileProps = { city: CustomerCity; selected: boolean; onPress: () => void };

export function CityTile({ city, selected, onPress }: CityTileProps) {
  const { colors } = useTheme();

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={`${city.name}, ${city.state}`}
      onPress={onPress}
      style={[styles.tile, { backgroundColor: colors.surface, borderColor: selected ? colors.primary : colors.border }]}>
      <Ionicons name="business-outline" size={28} color={colors.accent} />
      <AppText variant="label" numberOfLines={1}>
        {city.name}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  tile: {
    minWidth: 108,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
});
