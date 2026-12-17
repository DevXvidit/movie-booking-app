import type { AdminPartner } from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { useSetPartnerStatus } from '@/features/admin/hooks';

type SuspendControlProps = { partnerId: string; status: AdminPartner['status'] };

export function SuspendControl({ partnerId, status }: SuspendControlProps) {
  const { t } = useTranslation();
  const setStatus = useSetPartnerStatus(partnerId);
  const [isAsking, setIsAsking] = useState(false);
  const { control, handleSubmit, reset } = useForm({ defaultValues: { note: '' } });

  const stopAsking = () => {
    setIsAsking(false);
    reset();
  };
  const suspend = handleSubmit(({ note }) =>
    setStatus.mutate({ status: 'suspended', note: note.trim() }, { onSuccess: stopAsking }),
  );

  if (status === 'suspended') {
    return (
      <>
        <FormError error={setStatus.error} />
        <Button
          label={t('admin.restore')}
          loading={setStatus.isPending}
          onPress={() => setStatus.mutate({ status: 'approved', note: '' })}
        />
      </>
    );
  }
  if (!isAsking) {
    return <Button variant="secondary" label={t('admin.suspend')} onPress={() => setIsAsking(true)} />;
  }
  return (
    <>
      <FormField
        control={control}
        name="note"
        label={t('admin.reason')}
        isValid={(value) => value.trim().length > 0}
        invalidMessage={t('form.required')}
        maxLength={300}
      />
      <FormError error={setStatus.error} />
      <Button variant="danger" label={t('admin.suspend')} loading={setStatus.isPending} onPress={() => void suspend()} />
      <Button variant="secondary" label={t('admin.keep')} onPress={stopAsking} />
    </>
  );
}
