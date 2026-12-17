import { Controller, type Control, type FieldPathByValue, type FieldValues } from 'react-hook-form';
import type { TextInputProps } from 'react-native';

import { TextField } from '@/components/ui/text-field';

type FormFieldProps<T extends FieldValues> = Omit<TextInputProps, 'style' | 'value' | 'onChangeText' | 'onBlur'> & {
  control: Control<T>;
  name: FieldPathByValue<T, string>;
  label: string;
  isValid: (value: string) => boolean;
  invalidMessage: string;
};

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  isValid,
  invalidMessage,
  ...input
}: FormFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      rules={{ validate: (value: string) => isValid(value) || invalidMessage }}
      render={({ field, fieldState }) => (
        <TextField
          label={label}
          value={field.value}
          onChangeText={field.onChange}
          onBlur={field.onBlur}
          error={fieldState.error?.message}
          {...input}
        />
      )}
    />
  );
}
