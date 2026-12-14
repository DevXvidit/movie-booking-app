import { z } from 'zod';

export const platformRoles = ['customer', 'platform_admin'] as const;
export const partnerStatuses = ['pending', 'approved', 'rejected', 'suspended'] as const;
export const partnerRoles = ['owner', 'manager', 'staff'] as const;
export const cinemaStatuses = ['pending', 'active', 'inactive', 'rejected'] as const;
export const seatTypes = ['regular', 'premium', 'recliner'] as const;
export const showtimeFormats = ['2d', '3d', 'imax', '4dx'] as const;
export const showtimeStatuses = ['scheduled', 'cancelled'] as const;
export const showtimeSeatStatuses = ['available', 'held', 'booked', 'blocked'] as const;
export const seatHoldStatuses = ['active', 'converted', 'released', 'expired'] as const;
export const bookingStatuses = ['pending_payment', 'confirmed', 'cancelled', 'refunded', 'expired'] as const;
export const paymentKinds = ['charge', 'refund'] as const;
export const paymentProviders = ['stripe', 'razorpay'] as const;
export const paymentStatuses = ['pending', 'succeeded', 'failed'] as const;
export const devicePlatforms = ['ios', 'android'] as const;

export const seatTypeSchema = z.enum(seatTypes);

export type SeatType = z.infer<typeof seatTypeSchema>;
export type ShowtimeFormat = (typeof showtimeFormats)[number];
