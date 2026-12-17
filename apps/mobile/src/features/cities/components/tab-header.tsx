import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { Spacing } from '@/constants/theme';
import { useChosenCity } from '@/features/cities/hooks';
import { useTheme } from '@/hooks/use-theme';
import { openScreen } from '@/lib/navigation';

export function TabHeader({ title }: { title: string }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const city = useChosenCity();

  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="heading" accessibilityRole="header" numberOfLines={1}>
          {title}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={city ? t('city.change', { city: city.name }) : t('city.choose')}
          hitSlop={Spacing.md}
          onPress={() => openScreen('/city')}
          style={({ pressed }) => [styles.city, { opacity: pressed ? 0.6 : 1 }]}>
          <Ionicons name="location" size={14} color={colors.accent} />
          <AppText variant="caption" color="textMuted" numberOfLines={1} style={styles.cityName}>
            {city?.name ?? t('city.choose')}
          </AppText>
          <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
        </Pressable>
      </View>
      <IconButton icon="person-outline" label={t('tabs.profile')} onPress={() => openScreen('/profile')} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: Spacing.md },
  text: { flex: 1, gap: 2 },
  city: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: Spacing.xs },
  cityName: { flexShrink: 1 },
});
