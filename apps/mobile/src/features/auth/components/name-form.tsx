import { userNameSchema } from '@movie-booking/shared';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { useUpdateName } from '@/features/auth/hooks';

type NameFormProps = { initialName: string; onSaved: () => void };

export function NameForm({ initialName, onSaved }: NameFormProps) {
  const { t } = useTranslation();
  const updateName = useUpdateName();
  const { control, handleSubmit } = useForm({ defaultValues: { name: initialName } });
  const submit = handleSubmit(({ name }) => {
    if (updateName.isPending) return;
    updateName.mutate(userNameSchema.parse(name), { onSuccess: onSaved });
  });

  return (
    <View style={styles.form}>
      <Controller
        control={control}
        name="name"
        rules={{ validate: (value) => userNameSchema.safeParse(value).success || t('auth.nameInvalid') }}
        render={({ field, fieldState }) => (
          <TextField
            label={t('auth.name')}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            onSubmitEditing={() => void submit()}
            error={fieldState.error?.message ?? (updateName.isError ? authErrorMessage(updateName.error, t) : undefined)}
            autoComplete="name"
            maxLength={80}
            returnKeyType="done"
          />
        )}
      />
      <Button label={t('auth.saveName')} loading={updateName.isPending} onPress={submit} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
});
