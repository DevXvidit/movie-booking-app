import { emailSchema } from '@movie-booking/shared';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { useSendLoginCode } from '@/features/auth/hooks';

export function EmailForm({ onSent }: { onSent: (email: string) => void }) {
  const { t } = useTranslation();
  const sendCode = useSendLoginCode();
  const { control, handleSubmit } = useForm({ defaultValues: { email: '' } });

  const submit = handleSubmit(({ email }) => {
    if (sendCode.isPending) return;
    const address = emailSchema.parse(email);
    sendCode.mutate(address, { onSuccess: () => onSent(address) });
  });

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="email"
        rules={{ validate: (value) => emailSchema.safeParse(value).success || t('auth.emailInvalid') }}
        render={({ field, fieldState }) => (
          <TextField
            label={t('auth.email')}
            placeholder={t('auth.emailPlaceholder')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={() => void submit()}
            error={fieldState.error?.message ?? (sendCode.isError ? authErrorMessage(sendCode.error, t) : undefined)}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="send"
          />
        )}
      />
      <Button label={t('auth.sendCode')} loading={sendCode.isPending} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
});
