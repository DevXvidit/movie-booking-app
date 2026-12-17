import { useLocalSearchParams } from 'expo-router';

import { AddScreenForm } from '@/features/venues/components/add-screen-form';

export default function AddScreenScreen() {
  const { id, cinemaId } = useLocalSearchParams<{ id: string; cinemaId: string }>();
  return <AddScreenForm partnerId={id} cinemaId={cinemaId} />;
}
