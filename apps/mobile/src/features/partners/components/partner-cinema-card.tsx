import type { PartnerCinema } from '@movie-booking/shared';
import { StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { openScreen } from '@/lib/navigation';

export function PartnerCinemaCard({ partnerId, cinema }: { partnerId: string; cinema: PartnerCinema }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const { id, name, address, cityName, status, screens } = cinema;
  const isOpen = status === 'active';

  return (
    <PressableScale
      accessibilityRole={isOpen ? 'button' : undefined}
      disabled={!isOpen}
      onPress={() =>
        openScreen({ pathname: '/partners/[id]/cinemas/[cinemaId]', params: { id: partnerId, cinemaId: id } })
      }
      style={[styles.card, { backgroundColor: colors.surface }]}>
      <AppText variant="subheading">{name}</AppText>
      <AppText variant="caption" color="textMuted">
        {`${address}, ${cityName}`}
      </AppText>
      <AppText variant="label" color={status === 'rejected' ? 'danger' : isOpen ? 'success' : 'textMuted'}>
        {isOpen
          ? `${t('partner.cinemaStatus.active')} · ${t('partner.screens', { count: screens.length })}`
          : t(`partner.cinemaStatus.${status}`)}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.xs, padding: Spacing.lg, borderRadius: Radius.lg },
});
