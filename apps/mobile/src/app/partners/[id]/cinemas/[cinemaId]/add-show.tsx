import { useLocalSearchParams } from 'expo-router';

import { AddShowView } from '@/features/venues/components/add-show-view';

export default function AddShowScreen() {
  const { id, cinemaId, date } = useLocalSearchParams<{ id: string; cinemaId: string; date?: string }>();
  return <AddShowView partnerId={id} cinemaId={cinemaId} date={date} />;
}
