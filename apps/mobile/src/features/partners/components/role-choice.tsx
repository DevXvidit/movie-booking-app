import type { InviteBody } from '@movie-booking/shared';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectionTick } from '@/lib/haptics';

const roles = ['staff', 'manager'] as const;

type RoleChoiceProps = { value: InviteBody['role']; onChange: (role: InviteBody['role']) => void };

export function RoleChoice({ value, onChange }: RoleChoiceProps) {
  const { t } = useTranslation();
  const { colors } = useTheme();

  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={t('partner.role')} style={styles.group}>
      <AppText variant="label">{t('partner.role')}</AppText>
      {roles.map((role) => {
        const checked = role === value;
        return (
          <Pressable
            key={role}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            onPress={() => {
              if (checked) return;
              selectionTick();
              onChange(role);
            }}
            style={[
              styles.role,
              { backgroundColor: colors.surface, borderColor: checked ? colors.accent : colors.border },
            ]}>
            <Ionicons
              name={checked ? 'radio-button-on' : 'radio-button-off'}
              size={22}
              color={checked ? colors.accent : colors.textMuted}
            />
            <View style={styles.text}>
              <AppText variant="subheading">{t(`auth.roles.${role}`)}</AppText>
              <AppText>{t(`partner.roleCan.${role}`)}</AppText>
              <AppText color="textMuted">{t(`partner.roleCannot.${role}`)}</AppText>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: Spacing.md },
  role: { flexDirection: 'row', gap: Spacing.md, padding: Spacing.lg, borderRadius: Radius.lg, borderWidth: 1 },
  text: { flex: 1, gap: Spacing.xs },
});
