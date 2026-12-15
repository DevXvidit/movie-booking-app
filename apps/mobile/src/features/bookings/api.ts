import { bookingCheckoutSchema, bookingSchema, type Booking, type BookingCheckout } from '@movie-booking/shared';

import { apiSend } from '@/api/client';

export function startBooking(holdId: string): Promise<BookingCheckout> {
  return apiSend('POST', `/holds/${encodeURIComponent(holdId)}/booking`, undefined, bookingCheckoutSchema);
}

export function checkBookingPayment(bookingId: string): Promise<Booking> {
  return apiSend('POST', `/bookings/${encodeURIComponent(bookingId)}/payment/check`, undefined, bookingSchema);
}
