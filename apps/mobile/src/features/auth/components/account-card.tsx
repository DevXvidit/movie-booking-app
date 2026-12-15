import type { CurrentUser } from '@movie-booking/shared';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { NameForm } from '@/features/auth/components/name-form';
import { useCurrentUser, useLogout } from '@/features/auth/hooks';
import { openScreen } from '@/lib/navigation';

export function AccountCard() {
  const { t } = useTranslation();
  const { data: user, isLoggedIn, isError, refetch } = useCurrentUser();

  if (!isLoggedIn) {
    return (
      <Card>
        <AppText variant="subheading">{t('auth.loggedOutTitle')}</AppText>
        <AppText color="textMuted">{t('auth.loggedOutMessage')}</AppText>
        <Button label={t('auth.logIn')} onPress={() => openScreen('/login')} />
      </Card>
    );
  }
  if (user) return <LoggedInCard user={user} />;
  if (isError) {
    return (
      <Card>
        <AppText>{t('auth.accountFailed')}</AppText>
        <Button variant="secondary" label={t('common.tryAgain')} onPress={() => void refetch()} />
      </Card>
    );
  }
  return <Skeleton height={150} accessibilityLabel={t('auth.loadingAccount')} />;
}

function LoggedInCard({ user }: { user: CurrentUser }) {
  const { t } = useTranslation();
  const logout = useLogout();

  return (
    <Card>
      <View>
        {user.name ? <AppText variant="heading">{user.name}</AppText> : null}
        <AppText color="textMuted">{user.email}</AppText>
      </View>
      {user.platformRole === 'platform_admin' ? (
        <AppText variant="label">{t('auth.roles.platformAdmin')}</AppText>
      ) : null}
      {user.memberships.map(({ partnerId, partnerName, role }) => (
        <AppText key={partnerId} variant="label">
          {`${partnerName} · ${t(`auth.roles.${role}`)}`}
        </AppText>
      ))}
      {user.name ? null : <NameForm />}
      <Button
        variant="secondary"
        label={t('auth.logOut')}
        loading={logout.isPending}
        onPress={() => logout.mutate()}
      />
    </Card>
  );
}
