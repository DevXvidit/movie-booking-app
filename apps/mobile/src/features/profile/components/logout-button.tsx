import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { useLogout } from '@/features/auth/hooks';

export function LogoutButton() {
  const { t } = useTranslation();
  const [isAsking, setIsAsking] = useState(false);
  const logout = useLogout();

  return (
    <>
      <Button
        variant="danger"
        icon="log-out-outline"
        label={t('auth.logOut')}
        loading={logout.isPending}
        onPress={() => setIsAsking(true)}
      />
      <ConfirmDialog
        visible={isAsking}
        title={t('profile.logOutTitle')}
        message={t('profile.logOutMessage')}
        confirmLabel={t('auth.logOut')}
        cancelLabel={t('profile.stay')}
        onConfirm={() => {
          setIsAsking(false);
          logout.mutate();
        }}
        onCancel={() => setIsAsking(false)}
      />
    </>
  );
}
