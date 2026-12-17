import { cinemaInputSchema } from '@movie-booking/shared';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useAddCinema, useAdminPartners } from '@/features/admin/hooks';
import { PartnerCityChoice } from '@/features/partners/components/partner-city-choice';
import { isAddress, isName } from '@/features/partners/validation';
import { closeScreen } from '@/lib/navigation';

export function AddCinemaForm({ partnerId }: { partnerId: string }) {
  const { t } = useTranslation();
  const addCinema = useAddCinema(partnerId);
  const company = useAdminPartners().data?.find(({ id }) => id === partnerId);
  const { control, handleSubmit } = useForm({ defaultValues: { name: '', address: '', citySlug: '' } });
  const submit = handleSubmit((form) =>
    addCinema.mutate(cinemaInputSchema.parse(form), { onSuccess: () => closeScreen() }),
  );

  return (
    <Screen>
      <ScreenHeader title={t('admin.addCinema')} subtitle={company?.displayName} />
      <AppText color="textMuted">{t('admin.addCinemaIntro')}</AppText>
      <FormField
        control={control}
        name="name"
        label={t('partner.cinemaName')}
        isValid={isName}
        invalidMessage={t('form.nameInvalid')}
        maxLength={80}
      />
      <FormField
        control={control}
        name="address"
        label={t('partner.address')}
        isValid={isAddress}
        invalidMessage={t('form.addressInvalid')}
        maxLength={200}
      />
      <Controller
        control={control}
        name="citySlug"
        rules={{ required: t('form.required') }}
        render={({ field, fieldState }) => (
          <>
            <PartnerCityChoice value={field.value} onChange={field.onChange} />
            {fieldState.error ? <AppText color="danger">{fieldState.error.message}</AppText> : null}
          </>
        )}
      />
      <FormError error={addCinema.error} />
      <Button label={t('admin.addCinema')} loading={addCinema.isPending} onPress={() => void submit()} />
    </Screen>
  );
}
