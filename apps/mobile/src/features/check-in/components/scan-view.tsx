import { checkInBodySchema } from '@movie-booking/shared';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckInResultCard } from '@/features/check-in/components/check-in-result-card';
import { TicketCamera } from '@/features/check-in/components/ticket-camera';
import { useCheckIn } from '@/features/check-in/hooks';

export function ScanView() {
  const { t } = useTranslation();
  const checkIn = useCheckIn();
  const { control, handleSubmit, reset } = useForm({ defaultValues: { code: '' } });

  const next = () => {
    reset();
    checkIn.reset();
  };
  const submit = handleSubmit(({ code }) => {
    if (!checkIn.isPending) checkIn.mutate(code.trim());
  });

  return (
    <Screen>
      <ScreenHeader title={t('scan.title')} />
      {checkIn.isPending ? (
        <Skeleton height={320} accessibilityLabel={t('scan.checking')} />
      ) : checkIn.data || checkIn.isError ? (
        <>
          {checkIn.data ? <CheckInResultCard ticket={checkIn.data} /> : <FormError error={checkIn.error} />}
          <Button label={t('scan.next')} onPress={next} />
        </>
      ) : (
        <>
          <TicketCamera onScan={(code) => checkIn.mutate(code)} />
          <FormField
            control={control}
            name="code"
            label={t('scan.reference')}
            isValid={(code) => checkInBodySchema.safeParse({ code }).success}
            invalidMessage={t('form.required')}
            placeholder="BK7Q2XMA"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={100}
            onSubmitEditing={() => void submit()}
          />
          <Button variant="secondary" label={t('scan.check')} onPress={() => void submit()} />
        </>
      )}
    </Screen>
  );
}
