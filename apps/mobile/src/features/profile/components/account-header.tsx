import type { CurrentUser } from '@movie-booking/shared';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { IconButton } from '@/components/ui/icon-button';
import { Radius, Spacing } from '@/constants/theme';
import { NameForm } from '@/features/auth/components/name-form';
import { useTheme } from '@/hooks/use-theme';

export function AccountHeader({ user }: { user: CurrentUser }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const { name, email } = user;

  return (
    <View style={styles.account}>
      <View style={styles.row}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <AppText variant="title" color="onPrimary" maxFontSizeMultiplier={1.2}>
            {(name || email).charAt(0).toUpperCase()}
          </AppText>
        </View>
        <View style={styles.text}>
          <AppText variant="heading" numberOfLines={1}>
            {name || t('profile.noName')}
          </AppText>
          <AppText color="textMuted" numberOfLines={1}>
            {email}
          </AppText>
        </View>
        <IconButton
          icon={isEditing ? 'close' : 'pencil'}
          label={isEditing ? t('common.close') : t('profile.editName')}
          onPress={() => setIsEditing(!isEditing)}
        />
      </View>
      {isEditing ? <NameForm initialName={name} onSaved={() => setIsEditing(false)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  account: { gap: Spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  avatar: { width: 64, height: 64, alignItems: 'center', justifyContent: 'center', borderRadius: Radius.pill },
  text: { flex: 1, gap: 2 },
});
