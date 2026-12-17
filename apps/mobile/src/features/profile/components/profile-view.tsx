import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Menu, MenuRow } from '@/components/ui/menu';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Spacing } from '@/constants/theme';
import { useCurrentUser } from '@/features/auth/hooks';
import { useChosenCity } from '@/features/cities/hooks';
import { AccountHeader } from '@/features/profile/components/account-header';
import { LogoutButton } from '@/features/profile/components/logout-button';
import { WorkMenu } from '@/features/profile/components/work-menu';
import { openScreen } from '@/lib/navigation';

export function ProfileView() {
  const { t } = useTranslation();
  const city = useChosenCity();
  const { data: user, isLoggedIn, isError, refetch } = useCurrentUser();

  return (
    <Screen onRefresh={isLoggedIn ? () => refetch() : undefined}>
      <ScreenHeader title={t('tabs.profile')} />
      <View style={styles.sections}>
        {user ? (
          <AccountHeader user={user} />
        ) : isLoggedIn && isError ? (
          <View style={styles.login}>
            <AppText align="center">{t('auth.accountFailed')}</AppText>
            <Button variant="secondary" label={t('common.tryAgain')} onPress={() => void refetch()} />
          </View>
        ) : isLoggedIn ? (
          <Skeleton height={88} accessibilityLabel={t('auth.loadingAccount')} />
        ) : (
          <View style={styles.login}>
            <AppText variant="heading" align="center">
              {t('auth.loggedOutTitle')}
            </AppText>
            <AppText color="textMuted" align="center">
              {t('auth.loggedOutMessage')}
            </AppText>
            <Button label={t('auth.logIn')} onPress={() => openScreen('/login')} />
          </View>
        )}
        {user ? <WorkMenu user={user} /> : null}
        <Menu title={t('profile.movies')}>
          <MenuRow
            icon="ticket-outline"
            title={t('profile.myTickets')}
            note={t('profile.myTicketsNote')}
            onPress={() => router.dismissTo('/tickets')}
          />
          <MenuRow
            icon="location-outline"
            title={t('profile.city')}
            note={city?.name}
            onPress={() => openScreen('/city')}
          />
        </Menu>
        <Menu title={t('profile.more')}>
          <MenuRow icon="help-circle-outline" title={t('help.title')} onPress={() => openScreen('/help')} />
          <MenuRow icon="information-circle-outline" title={t('about.title')} onPress={() => openScreen('/about')} />
        </Menu>
        {isLoggedIn ? <LogoutButton /> : null}
        <AppText variant="caption" color="textMuted" align="center">
          {t('profile.version', { version: Constants.expoConfig?.version ?? '' })}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sections: { gap: Spacing.xl, paddingTop: Spacing.sm },
  login: { gap: Spacing.md },
});
