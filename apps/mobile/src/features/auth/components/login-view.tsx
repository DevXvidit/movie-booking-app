import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { BackButton } from '@/components/ui/back-button';
import { PressableScale } from '@/components/ui/pressable-scale';
import { Screen } from '@/components/ui/screen';
import { Radius, Spacing } from '@/constants/theme';
import { CodeForm } from '@/features/auth/components/code-form';
import { EmailForm } from '@/features/auth/components/email-form';
import { PosterWall } from '@/features/movies/components/poster-wall';
import { useKeyboardOpen } from '@/hooks/use-keyboard-open';
import { useTheme } from '@/hooks/use-theme';
import { useWelcomeStore } from '@/store/welcome';
import { closeScreen } from '@/lib/navigation';

export function LoginView({ isFirstOpen = false }: { isFirstOpen?: boolean }) {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const isTyping = useKeyboardOpen();
  const [email, setEmail] = useState<string | null>(null);
  const finishWelcome = useWelcomeStore((state) => state.finish);

  const leave = () => {
    finishWelcome();
    if (isFirstOpen) router.replace('/');
    else closeScreen();
  };

  return (
    <Screen
      edges={['bottom']}
      bleed
      overlay={
        <View style={[styles.corner, isFirstOpen && styles.right, { top: insets.top + Spacing.md }]}>
          {isFirstOpen ? (
            <PressableScale
              accessibilityRole="button"
              hitSlop={Spacing.sm}
              onPress={leave}
              style={[styles.skip, { backgroundColor: colors.scrim }]}>
              <AppText variant="label">{t('auth.skip')}</AppText>
            </PressableScale>
          ) : (
            <BackButton overImage />
          )}
        </View>
      }>
      <PosterWall height={Math.round(height * (isTyping ? 0.16 : 0.46))} />
      <View style={styles.panel}>
        <View style={styles.intro}>
          {isFirstOpen ? (
            <AppText variant="label" color="accent" align="center">
              {Constants.expoConfig?.name}
            </AppText>
          ) : null}
          <AppText variant="title" align="center" accessibilityRole="header">
            {isFirstOpen ? t('auth.welcome') : t('auth.logIn')}
          </AppText>
          {email ? null : (
            <AppText color="textMuted" align="center">
              {t('auth.intro')}
            </AppText>
          )}
        </View>
        {email ? (
          <CodeForm email={email} onChangeEmail={() => setEmail(null)} onLoggedIn={leave} />
        ) : (
          <EmailForm onSent={setEmail} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  corner: { position: 'absolute', left: Spacing.lg },
  right: { left: undefined, right: Spacing.lg },
  skip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: Spacing.lg, borderRadius: Radius.pill },
  panel: { gap: Spacing.xl, paddingHorizontal: Spacing.lg },
  intro: { gap: Spacing.sm },
});
