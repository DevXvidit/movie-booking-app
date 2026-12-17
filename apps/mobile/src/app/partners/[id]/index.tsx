import { useLocalSearchParams } from 'expo-router';

import { PartnerView } from '@/features/partners/components/partner-view';

export default function PartnerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PartnerView partnerId={id} />;
}
