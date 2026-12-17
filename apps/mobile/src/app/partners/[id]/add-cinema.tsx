import { useLocalSearchParams } from 'expo-router';

import { AddCinemaForm } from '@/features/partners/components/add-cinema-form';

export default function AddCinemaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AddCinemaForm partnerId={id} />;
}
