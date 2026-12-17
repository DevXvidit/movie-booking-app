import { LOGIN_CODE_LENGTH, loginCodeSchema } from '@movie-booking/shared';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { CodeField } from '@/components/ui/code-field';
import { Spacing } from '@/constants/theme';
import { authErrorMessage, isCodeRefused } from '@/features/auth/errors';
import { useLogin, useSendLoginCode } from '@/features/auth/hooks';
import { errorBuzz } from '@/lib/haptics';

type CodeFormProps = {
  email: string;
  onLoggedIn: () => void;
  onChangeEmail: () => void;
};

export function CodeForm({ email, onLoggedIn, onChangeEmail }: CodeFormProps) {
  const { t } = useTranslation();
  const login = useLogin();
  const resend = useSendLoginCode();
  const { control, handleSubmit, reset, clearErrors } = useForm({
    defaultValues: { code: '' },
    reValidateMode: 'onSubmit',
  });
  const requestError = login.error ?? resend.error;

  const submit = handleSubmit(({ code }) => {
    if (login.isPending) return;
    login.mutate(
      { email, code: loginCodeSchema.parse(code) },
      {
        onSuccess: onLoggedIn,
        onError: (error) => {
          errorBuzz();
          if (isCodeRefused(error)) reset();
        },
      },
    );
  });

  const sendAgain = () => {
    login.reset();
    reset();
    resend.mutate(email);
  };

  return (
    <View style={styles.form}>
      <AppText color="textMuted" align="center">
        {resend.isSuccess ? t('auth.codeSentAgain', { email }) : t('auth.codeSent', { email })}
      </AppText>
      <Controller
        control={control}
        name="code"
        rules={{
          validate: (value) =>
            loginCodeSchema.safeParse(value).success || t('auth.codeInvalid', { count: LOGIN_CODE_LENGTH }),
        }}
        render={({ field, fieldState }) => (
          <CodeField
            label={t('auth.code')}
            length={LOGIN_CODE_LENGTH}
            value={field.value}
            onChange={(value) => {
              if (login.isPending) return;
              if (login.isError) login.reset();
              clearErrors('code');
              field.onChange(value);
            }}
            onFilled={() => void submit()}
            error={fieldState.error?.message ?? (requestError ? authErrorMessage(requestError, t) : undefined)}
          />
        )}
      />
      <Button label={t('auth.logIn')} loading={login.isPending} onPress={submit} />
      <Button variant="secondary" label={t('auth.sendAgain')} loading={resend.isPending} onPress={sendAgain} />
      <Button variant="secondary" label={t('auth.changeEmail')} onPress={onChangeEmail} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
});
