import type { InviteBody, Partner } from '@movie-booking/shared';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { FormError } from '@/components/ui/form-error';
import { Screen } from '@/components/ui/screen';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Skeleton } from '@/components/ui/skeleton';
import { ErrorState } from '@/components/ui/state-views';
import { RoleChoice } from '@/features/partners/components/role-choice';
import { useChangeMemberRole, usePartner, useRemoveMember } from '@/features/partners/hooks';
import { closeScreen } from '@/lib/navigation';

type MemberViewProps = { partnerId: string; memberId: string };

export function MemberView({ partnerId, memberId }: MemberViewProps) {
  const { t } = useTranslation();
  const { data: partner, refetch } = usePartner(partnerId);
  const member = partner?.members.find(({ id }) => id === memberId);

  return (
    <Screen>
      <ScreenHeader title={member?.name || t('partner.member')} subtitle={member?.email} />
      {member && member.role !== 'owner' ? (
        <MemberForm key={member.role} partnerId={partnerId} member={member} role={member.role} />
      ) : partner ? (
        <ErrorState message={t('manageErrors.member_not_found')} onRetry={() => void refetch()} />
      ) : (
        <Skeleton height={240} accessibilityLabel={t('partner.loading')} />
      )}
    </Screen>
  );
}

type MemberFormProps = { partnerId: string; member: Partner['members'][number]; role: InviteBody['role'] };

function MemberForm({ partnerId, member, role }: MemberFormProps) {
  const { t } = useTranslation();
  const [chosenRole, setChosenRole] = useState(role);
  const [isAsking, setIsAsking] = useState(false);
  const changeRole = useChangeMemberRole(partnerId, member.id);
  const remove = useRemoveMember(partnerId, member.id);

  return (
    <>
      <RoleChoice value={chosenRole} onChange={setChosenRole} />
      <FormError error={changeRole.error ?? remove.error} />
      {chosenRole === role ? null : (
        <Button
          label={t('partner.saveRole')}
          loading={changeRole.isPending}
          onPress={() => changeRole.mutate(chosenRole, { onSuccess: () => closeScreen() })}
        />
      )}
      <Button
        variant="danger"
        icon="person-remove-outline"
        label={t('partner.removeMember')}
        loading={remove.isPending}
        onPress={() => setIsAsking(true)}
      />
      <ConfirmDialog
        visible={isAsking}
        title={t('partner.removeTitle', { name: member.name || member.email })}
        message={t('partner.removeMessage')}
        confirmLabel={t('partner.removeMember')}
        cancelLabel={t('partner.keepMember')}
        onConfirm={() => {
          setIsAsking(false);
          remove.mutate(undefined, { onSuccess: () => closeScreen() });
        }}
        onCancel={() => setIsAsking(false)}
      />
    </>
  );
}
