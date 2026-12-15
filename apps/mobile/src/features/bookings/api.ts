import {
  bookingCheckoutSchema,
  bookingListSchema,
  bookingSchema,
  type Booking,
  type BookingCheckout,
  type BookingList,
} from '@movie-booking/shared';

import { apiGet, apiSend } from '@/api/client';

export function startBooking(holdId: string): Promise<BookingCheckout> {
  return apiSend('POST', `/holds/${encodeURIComponent(holdId)}/booking`, undefined, bookingCheckoutSchema);
}

export function checkBookingPayment(bookingId: string): Promise<Booking> {
  return apiSend('POST', `/bookings/${encodeURIComponent(bookingId)}/payment/check`, undefined, bookingSchema);
}

export function fetchBookings(): Promise<BookingList> {
  return apiGet('/bookings', bookingListSchema);
}

export function cancelBooking(bookingId: string): Promise<Booking> {
  return apiSend('POST', `/bookings/${encodeURIComponent(bookingId)}/cancel`, undefined, bookingSchema);
}
