import type { Partner } from '@movie-booking/shared';
import { useTranslation } from 'react-i18next';

import { Menu, MenuRow } from '@/components/ui/menu';
import { openScreen } from '@/lib/navigation';

type TeamMenuProps = { partnerId: string; members: Partner['members']; canChange: boolean };

export function TeamMenu({ partnerId, members, canChange }: TeamMenuProps) {
  const { t } = useTranslation();

  return (
    <Menu title={t('partner.team')}>
      {members.map(({ id, name, email, role }) => (
        <MenuRow
          key={id}
          icon="person-outline"
          title={name || email}
          note={name ? `${t(`auth.roles.${role}`)} · ${email}` : t(`auth.roles.${role}`)}
          onPress={
            canChange && role !== 'owner'
              ? () =>
                  openScreen({
                    pathname: '/partners/[id]/members/[memberId]',
                    params: { id: partnerId, memberId: id },
                  })
              : undefined
          }
        />
      ))}
    </Menu>
  );
}
