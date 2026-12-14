import {
  bookingStatuses,
  cinemaStatuses,
  devicePlatforms,
  partnerRoles,
  partnerStatuses,
  paymentKinds,
  paymentProviders,
  paymentStatuses,
  platformRoles,
  seatHoldStatuses,
  seatTypes,
  showtimeFormats,
  showtimeSeatStatuses,
  showtimeStatuses,
} from '@movie-booking/shared';
import { pgEnum } from 'drizzle-orm/pg-core';

export const platformRoleEnum = pgEnum('platform_role', platformRoles);
export const partnerStatusEnum = pgEnum('partner_status', partnerStatuses);
export const partnerRoleEnum = pgEnum('partner_role', partnerRoles);
export const cinemaStatusEnum = pgEnum('cinema_status', cinemaStatuses);
export const seatTypeEnum = pgEnum('seat_type', seatTypes);
export const showtimeFormatEnum = pgEnum('showtime_format', showtimeFormats);
export const showtimeStatusEnum = pgEnum('showtime_status', showtimeStatuses);
export const showtimeSeatStatusEnum = pgEnum('showtime_seat_status', showtimeSeatStatuses);
export const seatHoldStatusEnum = pgEnum('seat_hold_status', seatHoldStatuses);
export const bookingStatusEnum = pgEnum('booking_status', bookingStatuses);
export const paymentKindEnum = pgEnum('payment_kind', paymentKinds);
export const paymentProviderEnum = pgEnum('payment_provider', paymentProviders);
export const paymentStatusEnum = pgEnum('payment_status', paymentStatuses);
export const devicePlatformEnum = pgEnum('device_platform', devicePlatforms);
