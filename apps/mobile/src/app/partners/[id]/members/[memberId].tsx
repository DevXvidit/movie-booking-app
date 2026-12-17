import { useLocalSearchParams } from 'expo-router';

import { MemberView } from '@/features/partners/components/member-view';

export default function MemberScreen() {
  const { id, memberId } = useLocalSearchParams<{ id: string; memberId: string }>();
  return <MemberView partnerId={id} memberId={memberId} />;
}
