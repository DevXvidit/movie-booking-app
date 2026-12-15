import { useLocalSearchParams } from 'expo-router';

import { ShowtimesBrowser } from '@/features/showtimes/components/showtimes-browser';

export default function ShowtimesScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ShowtimesBrowser movieId={id} />;
}
