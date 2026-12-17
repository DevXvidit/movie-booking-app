import { addPartnerBodySchema, emailSchema } from '@movie-booking/shared';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { useAddPartner } from '@/features/admin/hooks';
import { PartnerCityChoice } from '@/features/partners/components/partner-city-choice';
import { isAddress, isName, isPhone, isTaxIdOrEmpty } from '@/features/partners/validation';
import { closeScreen } from '@/lib/navigation';

const emptyForm = {
  ownerEmail: '',
  displayName: '',
  legalName: '',
  contactPhone: '',
  taxId: '',
  cinema: { name: '', address: '', citySlug: '' },
};

export function AddCompanyForm() {
  const { t } = useTranslation();
  const addPartner = useAddPartner();
  const { control, handleSubmit } = useForm({ defaultValues: emptyForm });

  const submit = handleSubmit((form) => {
    const body = addPartnerBodySchema.parse({ ...form, taxId: form.taxId.trim() || undefined });
    addPartner.mutate(body, { onSuccess: () => closeScreen() });
  });

  return (
    <Screen>
      <ScreenHeader title={t('admin.addCompany')} />
      <AppText color="textMuted">{t('admin.addCompanyIntro')}</AppText>
      <AppText variant="heading">{t('admin.company')}</AppText>
      <FormField
        control={control}
        name="displayName"
        label={t('partner.displayName')}
        isValid={isName}
        invalidMessage={t('form.nameInvalid')}
        maxLength={80}
      />
      <FormField
        control={control}
        name="legalName"
        label={t('partner.legalName')}
        isValid={isName}
        invalidMessage={t('form.nameInvalid')}
        autoComplete="organization"
        maxLength={80}
      />
      <FormField
        control={control}
        name="ownerEmail"
        label={t('admin.ownerEmail')}
        isValid={(value) => emailSchema.safeParse(value).success}
        invalidMessage={t('auth.emailInvalid')}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />
      <FormField
        control={control}
        name="contactPhone"
        label={t('partner.phone')}
        isValid={isPhone}
        invalidMessage={t('form.phoneInvalid')}
        autoComplete="tel"
        keyboardType="phone-pad"
        maxLength={17}
      />
      <FormField
        control={control}
        name="taxId"
        label={t('partner.taxId')}
        isValid={isTaxIdOrEmpty}
        invalidMessage={t('form.taxIdInvalid')}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={15}
      />
      <AppText variant="heading">{t('admin.firstCinema')}</AppText>
      <FormField
        control={control}
        name="cinema.name"
        label={t('partner.cinemaName')}
        isValid={isName}
        invalidMessage={t('form.nameInvalid')}
        maxLength={80}
      />
      <FormField
        control={control}
        name="cinema.address"
        label={t('partner.address')}
        isValid={isAddress}
        invalidMessage={t('form.addressInvalid')}
        maxLength={200}
      />
      <Controller
        control={control}
        name="cinema.citySlug"
        rules={{ required: t('form.required') }}
        render={({ field, fieldState }) => (
          <>
            <PartnerCityChoice value={field.value} onChange={field.onChange} />
            {fieldState.error ? <AppText color="danger">{fieldState.error.message}</AppText> : null}
          </>
        )}
      />
      <FormError error={addPartner.error} />
      <Button label={t('admin.addCompany')} loading={addPartner.isPending} onPress={() => void submit()} />
    </Screen>
  );
}
