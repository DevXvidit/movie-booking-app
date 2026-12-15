import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { CodeForm } from '@/features/auth/components/code-form';
import { EmailForm } from '@/features/auth/components/email-form';

export function LoginView() {
  const { t } = useTranslation();
  const [email, setEmail] = useState<string | null>(null);

  return (
    <Screen>
      <ScreenHeader title={t('auth.logIn')} />
      {email ? (
        <CodeForm
          email={email}
          onChangeEmail={() => setEmail(null)}
          onLoggedIn={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
        />
      ) : (
        <>
          <AppText color="textMuted">{t('auth.intro')}</AppText>
          <EmailForm onSent={setEmail} />
        </>
      )}
    </Screen>
  );
}
