import { useLocalSearchParams } from 'expo-router';

import { InviteForm } from '@/features/partners/components/invite-form';

export default function InviteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <InviteForm partnerId={id} />;
}
