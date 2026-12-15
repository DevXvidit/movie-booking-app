import { useLocalSearchParams } from 'expo-router';

import { BookingView } from '@/features/bookings/components/booking-view';

export default function BookingScreen() {
  const { id, justPaid } = useLocalSearchParams<{ id: string; justPaid?: string }>();
  return <BookingView id={id} justPaid={justPaid === 'true'} />;
}
