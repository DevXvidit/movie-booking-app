import { useLocalSearchParams } from 'expo-router';

import { ScreenView } from '@/features/venues/components/screen-view';

export default function ManageScreenRoute() {
  const { id, cinemaId, screenId } = useLocalSearchParams<{ id: string; cinemaId: string; screenId: string }>();
  return <ScreenView partnerId={id} cinemaId={cinemaId} screenId={screenId} />;
}
