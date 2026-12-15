import type { Booking, BookingCheckout } from '@movie-booking/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import RazorpayCheckout from 'react-native-razorpay';

import { useCurrentUser } from '@/features/auth/hooks';
import { cancelBooking, checkBookingPayment, fetchBookings, startBooking } from '@/features/bookings/api';
import { askToSendReminders } from '@/features/reminders/reminders';
import type { HeldSeats } from '@/features/seats/api';
import { useTheme } from '@/hooks/use-theme';
import { useSessionStore } from '@/store/session';

const POLL_MS = 3000;

const bookingListKey = ['bookings', 'list'] as const;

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
  const { t } = useTranslation();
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
      router.replace({ pathname: '/bookings/[id]', params: { id: booking.id, justPaid: 'true' } });
      void askToSendReminders(t)
        .catch(() => undefined)
        .then(() => queryClient.invalidateQueries({ queryKey: bookingListKey }));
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

export function useBookings() {
  const isLoggedIn = useSessionStore((state) => state.token !== null);
  return useQuery({ queryKey: bookingListKey, queryFn: fetchBookings, enabled: isLoggedIn });
}

export function useCancelBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: cancelBooking,
    onSuccess: (booking) => {
      queryClient.setQueryData<Booking>(bookingKey(booking.id), booking);
      void queryClient.invalidateQueries({ queryKey: bookingListKey });
      void queryClient.invalidateQueries({ queryKey: ['showtimes'] });
    },
  });
}
