import { CANCEL_CUTOFF_HOURS, MAX_SEATS_PER_BOOKING } from '@movie-booking/shared';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const questions = ['code', 'hold', 'ticket', 'cancel', 'refund', 'city'] as const;

export function HelpView() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [open, setOpen] = useState<(typeof questions)[number] | null>(null);

  return (
    <Screen>
      <ScreenHeader title={t('help.title')} />
      <View style={styles.list}>
        {questions.map((question) => {
          const isOpen = question === open;
          return (
            <Pressable
              key={question}
              accessibilityRole="button"
              accessibilityState={{ expanded: isOpen }}
              onPress={() => setOpen(isOpen ? null : question)}
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.row}>
                <AppText variant="label" style={styles.question}>
                  {t(`help.${question}.question`)}
                </AppText>
                <Ionicons name={isOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textMuted} />
              </View>
              {isOpen ? (
                <AppText color="textMuted">
                  {t(`help.${question}.answer`, { hours: CANCEL_CUTOFF_HOURS, seats: MAX_SEATS_PER_BOOKING })}
                </AppText>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.md },
  card: { gap: Spacing.sm, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: StyleSheet.hairlineWidth },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  question: { flex: 1 },
});
