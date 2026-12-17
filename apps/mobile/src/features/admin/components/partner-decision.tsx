import type { AdminPartner } from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { useReviewPartner } from '@/features/admin/hooks';

type PartnerDecisionProps = { partnerId: string; status: AdminPartner['status'] };

export function PartnerDecision({ partnerId, status }: PartnerDecisionProps) {
  const { t } = useTranslation();
  const review = useReviewPartner();
  const [isRefusing, setIsRefusing] = useState(false);
  const { control, handleSubmit, reset } = useForm({ defaultValues: { note: '' } });
  if (status === 'rejected') return null;

  const refusal = status === 'pending' ? ('rejected' as const) : ('suspended' as const);
  const refuseLabel = status === 'pending' ? t('admin.reject') : t('admin.suspend');
  const stopRefusing = () => {
    setIsRefusing(false);
    reset();
  };
  const approve = () => review.mutate({ id: partnerId, status: 'approved', note: '' });
  const refuse = handleSubmit(({ note }) =>
    review.mutate({ id: partnerId, status: refusal, note: note.trim() }, { onSuccess: stopRefusing }),
  );

  if (isRefusing) {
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
        <FormError error={review.error} />
        <Button variant="danger" label={refuseLabel} loading={review.isPending} onPress={() => void refuse()} />
        <Button variant="secondary" label={t('admin.keep')} onPress={stopRefusing} />
      </>
    );
  }
  return (
    <>
      <FormError error={review.error} />
      {status === 'approved' ? null : (
        <Button
          label={status === 'pending' ? t('admin.approve') : t('admin.restore')}
          loading={review.isPending}
          onPress={approve}
        />
      )}
      {status === 'suspended' ? null : (
        <Button variant="secondary" label={refuseLabel} onPress={() => setIsRefusing(true)} />
      )}
    </>
  );
}
