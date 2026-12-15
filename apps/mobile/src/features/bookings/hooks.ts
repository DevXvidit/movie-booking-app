import type { Booking, BookingCheckout } from '@movie-booking/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import RazorpayCheckout from 'react-native-razorpay';

import { checkBookingPayment, startBooking } from '@/features/bookings/api';
import type { HeldSeats } from '@/features/seats/api';
import { useCurrentUser } from '@/features/auth/hooks';
import { useTheme } from '@/hooks/use-theme';

const POLL_MS = 3000;

const bookingKey = (bookingId: string) => ['bookings', bookingId] as const;

export class PaymentNotCompletedError extends Error {}

async function opensAndPays(open: () => Promise<unknown>): Promise<boolean> {
  try {
    await open();
    return true;
  } catch {
    return false;
  }
}

async function checkOrNull(bookingId: string): Promise<Booking | null> {
  try {
    return await checkBookingPayment(bookingId);
  } catch {
    return null;
  }
}

export function usePayForSeats() {
  const queryClient = useQueryClient();
  const { colors } = useTheme();
  const { data: user } = useCurrentUser();

  const openSheet = ({ booking, payment }: BookingCheckout, hold: HeldSeats) =>
    RazorpayCheckout.open({
      key: payment.keyId,
      order_id: payment.orderId,
      amount: booking.totalMinor,
      currency: booking.currency,
      name: booking.cinema.name,
      description: booking.movie.title,
      timeout: Math.max(1, Math.floor((hold.endsAt - Date.now()) / 1000)),
      prefill: { email: user?.email, name: user?.name },
      theme: { color: colors.primary },
    });

  return useMutation({
    mutationFn: async (hold: HeldSeats) => {
      const checkout = await startBooking(hold.id);
      const sheetSaysPaid = await opensAndPays(() => openSheet(checkout, hold));
      const checked = await checkOrNull(checkout.booking.id);
      const booking = checked ?? checkout.booking;
      const unpaid = booking.status === 'pending_payment' || booking.status === 'expired';
      if (unpaid && !sheetSaysPaid) throw new PaymentNotCompletedError();
      return booking;
    },
    onSuccess: (booking) => {
      queryClient.setQueryData<Booking>(bookingKey(booking.id), booking);
      queryClient.removeQueries({ queryKey: ['seats', 'hold', booking.showtime.id] });
      void queryClient.invalidateQueries({ queryKey: ['showtimes'] });
      router.replace({ pathname: '/bookings/[id]', params: { id: booking.id } });
    },
  });
}

export function useBooking(bookingId: string) {
  return useQuery({
    queryKey: bookingKey(bookingId),
    queryFn: () => checkBookingPayment(bookingId),
    refetchInterval: ({ state }) => (state.data?.status === 'pending_payment' ? POLL_MS : false),
  });
}
