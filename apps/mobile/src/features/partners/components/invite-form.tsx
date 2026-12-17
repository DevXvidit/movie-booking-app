import { emailSchema, type InviteBody } from '@movie-booking/shared';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormError } from '@/components/ui/form-error';
import { FormField } from '@/components/ui/form-field';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { RoleChoice } from '@/features/partners/components/role-choice';
import { useInviteMember } from '@/features/partners/hooks';
import { closeScreen } from '@/lib/navigation';

export function InviteForm({ partnerId }: { partnerId: string }) {
  const { t } = useTranslation();
  const invite = useInviteMember(partnerId);
  const [role, setRole] = useState<InviteBody['role']>('staff');
  const { control, handleSubmit } = useForm({ defaultValues: { email: '' } });
  const submit = handleSubmit(({ email }) =>
    invite.mutate({ email: emailSchema.parse(email), role }, { onSuccess: () => closeScreen() }),
  );

  return (
    <Screen>
      <ScreenHeader title={t('partner.invite')} />
      <AppText color="textMuted">{t('partner.inviteIntro')}</AppText>
      <FormField
        control={control}
        name="email"
        label={t('auth.email')}
        isValid={(value) => emailSchema.safeParse(value).success}
        invalidMessage={t('auth.emailInvalid')}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />
      <RoleChoice value={role} onChange={setRole} />
      <FormError error={invite.error} />
      <Button label={t('partner.invite')} loading={invite.isPending} onPress={() => void submit()} />
    </Screen>
  );
}
