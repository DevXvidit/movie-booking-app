import { useLocalSearchParams } from 'expo-router';

import { SeatsView } from '@/features/seats/components/seats-view';

export default function SeatsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SeatsView showtimeId={id} />;
}
