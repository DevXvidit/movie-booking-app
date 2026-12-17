import { useLocalSearchParams } from 'expo-router';

import { CinemaDayView } from '@/features/venues/components/cinema-day-view';

export default function CinemaDayScreen() {
  const { id, cinemaId } = useLocalSearchParams<{ id: string; cinemaId: string }>();
  return <CinemaDayView partnerId={id} cinemaId={cinemaId} />;
}
