import { z } from 'zod';

import { bookingStatuses, seatTypeSchema, showtimeFormats } from './enums';

export const bookingIdParamsSchema = z.object({ id: z.uuid() });

export const bookingSchema = z.object({
  id: z.uuid(),
  reference: z.string(),
  status: z.enum(bookingStatuses),
  subtotalMinor: z.number().int().nonnegative(),
  convenienceFeeMinor: z.number().int().nonnegative(),
  totalMinor: z.number().int().positive(),
  currency: z.string(),
  createdAt: z.iso.datetime(),
  movie: z.object({ title: z.string(), posterPath: z.string().nullable(), certificate: z.string().nullable() }),
  cinema: z.object({ name: z.string(), address: z.string(), timeZone: z.string() }),
  showtime: z.object({
    id: z.uuid(),
    startsAt: z.iso.datetime(),
    language: z.string(),
    format: z.enum(showtimeFormats),
    screenName: z.string(),
  }),
  seats: z.array(z.object({ label: z.string(), seatType: seatTypeSchema, priceMinor: z.number().int() })),
});

export const bookingCheckoutSchema = z.object({
  booking: bookingSchema,
  payment: z.object({ keyId: z.string(), orderId: z.string() }),
});

export type Booking = z.infer<typeof bookingSchema>;
export type BookingCheckout = z.infer<typeof bookingCheckoutSchema>;
