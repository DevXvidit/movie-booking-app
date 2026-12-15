import { useLocalSearchParams } from 'expo-router';

import { ShowtimeSummaryView } from '@/features/showtimes/components/showtime-summary';

export default function ShowtimeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ShowtimeSummaryView id={id} />;
}
