import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Radius, Spacing } from '@/constants/theme';
import { CitySearchModal } from '@/features/partners/components/city-search-modal';
import { usePartnerCities } from '@/features/partners/hooks';
import { useTheme } from '@/hooks/use-theme';

type PartnerCityChoiceProps = { value: string; onChange: (slug: string) => void };

export function PartnerCityChoice({ value, onChange }: PartnerCityChoiceProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const { data, isError, refetch } = usePartnerCities();

  if (!data && isError) {
    return (
      <>
        <AppText color="danger">{t('partner.citiesFailed')}</AppText>
        <Button variant="secondary" label={t('common.tryAgain')} onPress={() => void refetch()} />
      </>
    );
  }
  if (!data) return <Skeleton height={80} accessibilityLabel={t('partner.city')} />;

  const chosen = data.find(({ slug }) => slug === value);
  const label = chosen ? `${chosen.name}, ${chosen.state}` : t('partner.chooseCity');

  return (
    <View style={styles.field}>
      <AppText variant="label">{t('partner.city')}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t('partner.city')}: ${label}`}
        onPress={() => setIsOpen(true)}
        style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <AppText color={chosen ? 'text' : 'textMuted'} style={styles.label}>
          {label}
        </AppText>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </Pressable>
      {isOpen ? (
        <CitySearchModal
          cities={data}
          onClose={() => setIsOpen(false)}
          onPick={(slug) => {
            setIsOpen(false);
            onChange(slug);
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: Spacing.sm },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  label: { flex: 1 },
});
