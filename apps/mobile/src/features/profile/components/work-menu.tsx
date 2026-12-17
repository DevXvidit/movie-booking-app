import type { CurrentUser } from '@movie-booking/shared';
import { useTranslation } from 'react-i18next';

import { Menu, MenuRow } from '@/components/ui/menu';
import { openScreen } from '@/lib/navigation';

export function WorkMenu({ user }: { user: CurrentUser }) {
  const { t } = useTranslation();
  const { memberships, platformRole } = user;
  const isAdmin = platformRole === 'platform_admin';
  if (memberships.length === 0 && !isAdmin) return null;
  const canScan = memberships.some(
    ({ role, partnerStatus }) => role !== 'owner' && (partnerStatus === 'approved' || partnerStatus === 'suspended'),
  );

  return (
    <Menu title={t('work.title')}>
      {isAdmin ? (
        <MenuRow
          icon="shield-checkmark-outline"
          title={t('work.admin')}
          note={t('auth.roles.platformAdmin')}
          onPress={() => openScreen('/admin')}
        />
      ) : null}
      {memberships.map(({ partnerId, partnerName, partnerStatus, role }) => (
        <MenuRow
          key={partnerId}
          icon="business-outline"
          title={partnerName}
          note={`${t(`auth.roles.${role}`)} · ${t(`work.status.${partnerStatus}`)}`}
          onPress={
            role === 'staff'
              ? undefined
              : () => openScreen({ pathname: '/partners/[id]', params: { id: partnerId } })
          }
        />
      ))}
      {canScan ? (
        <MenuRow
          icon="qr-code-outline"
          title={t('work.scan')}
          note={t('work.scanNote')}
          onPress={() => openScreen('/scan')}
        />
      ) : null}
    </Menu>
  );
}
