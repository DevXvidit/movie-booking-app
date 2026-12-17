import { useLocalSearchParams } from 'expo-router';

import { AddScreenForm } from '@/features/venues/components/add-screen-form';

export default function AddScreenScreen() {
  const { cinemaId } = useLocalSearchParams<{ cinemaId: string }>();
  return <AddScreenForm cinemaId={cinemaId} />;
}
