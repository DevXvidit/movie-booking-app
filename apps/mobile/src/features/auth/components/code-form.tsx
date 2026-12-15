import { LOGIN_CODE_LENGTH, loginCodeSchema } from '@movie-booking/shared';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { useLogin, useSendLoginCode } from '@/features/auth/hooks';

type CodeFormProps = {
  email: string;
  onLoggedIn: () => void;
  onChangeEmail: () => void;
};

export function CodeForm({ email, onLoggedIn, onChangeEmail }: CodeFormProps) {
  const { t } = useTranslation();
  const login = useLogin();
  const resend = useSendLoginCode();
  const { control, handleSubmit, reset } = useForm({ defaultValues: { code: '' } });
  const requestError = login.error ?? resend.error;

  const submit = handleSubmit(({ code }) => {
    if (login.isPending) return;
    login.mutate({ email, code: loginCodeSchema.parse(code) }, { onSuccess: onLoggedIn });
  });

  const sendAgain = () => {
    login.reset();
    reset();
    resend.mutate(email);
  };

  return (
    <View style={styles.form}>
      <AppText color="textMuted">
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
          <TextField
            label={t('auth.code')}
            value={field.value}
            onChangeText={(value) => {
              if (login.isError) login.reset();
              field.onChange(value);
            }}
            onBlur={field.onBlur}
            onSubmitEditing={() => void submit()}
            error={fieldState.error?.message ?? (requestError ? authErrorMessage(requestError, t) : undefined)}
            autoFocus
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            keyboardType="number-pad"
            maxLength={LOGIN_CODE_LENGTH}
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
