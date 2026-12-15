import { useLocalSearchParams } from 'expo-router';

import { CheckoutView } from '@/features/seats/components/checkout-view';

export default function CheckoutScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CheckoutView showtimeId={id} />;
}
