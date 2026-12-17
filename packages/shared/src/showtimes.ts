import { z } from 'zod';

import { seatTypeSchema, showtimeFormats } from './enums';

export const citySlugSchema = z.string().regex(/^[a-z0-9-]{1,60}$/);

export const showtimeIdParamsSchema = z.object({ id: z.uuid() });
export const showtimeDatesQuerySchema = z.object({ city: citySlugSchema });
export const showtimeListQuerySchema = z.object({ city: citySlugSchema, date: z.iso.date() });

const citySchema = z.object({
  slug: z.string(),
  name: z.string(),
  state: z.string(),
});

const customerCitySchema = citySchema.extend({ hasCinemas: z.boolean(), cinemaCount: z.number().int() });

export const cityListSchema = z.object({ cities: z.array(citySchema) });
export const customerCityListSchema = z.object({ cities: z.array(customerCitySchema) });

export const showtimeDatesSchema = z.object({ dates: z.array(z.iso.date()) });

const showtimeBaseSchema = z.object({
  id: z.uuid(),
  startsAt: z.iso.datetime(),
  language: z.string(),
  format: z.enum(showtimeFormats),
  screenName: z.string(),
  seatsLeft: z.number().int().nonnegative(),
});

const showtimeSummarySchema = showtimeBaseSchema.extend({
  priceFromMinor: z.number().int().positive(),
});

const cinemaShowtimesSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  address: z.string(),
  timeZone: z.string(),
  currency: z.string(),
  showtimes: z.array(showtimeSummarySchema),
});

export const showtimeListSchema = z.object({ cinemas: z.array(cinemaShowtimesSchema) });

export const showtimeDetailsSchema = showtimeBaseSchema.extend({
  endsAt: z.iso.datetime(),
  movie: z.object({
    id: z.uuid(),
    title: z.string(),
    posterPath: z.string().nullable(),
    certificate: z.string().nullable(),
  }),
  cinema: z.object({
    id: z.uuid(),
    name: z.string(),
    address: z.string(),
    timeZone: z.string(),
    currency: z.string(),
  }),
  prices: z.array(z.object({ seatType: seatTypeSchema, priceMinor: z.number().int().positive() })),
});

export type City = z.infer<typeof citySchema>;
export type CustomerCity = z.infer<typeof customerCitySchema>;
export type CustomerCityList = z.infer<typeof customerCityListSchema>;
export type CityList = z.infer<typeof cityListSchema>;
export type ShowtimeDates = z.infer<typeof showtimeDatesSchema>;
export type ShowtimeSummary = z.infer<typeof showtimeSummarySchema>;
export type CinemaShowtimes = z.infer<typeof cinemaShowtimesSchema>;
export type ShowtimeList = z.infer<typeof showtimeListSchema>;
export type ShowtimeDetails = z.infer<typeof showtimeDetailsSchema>;
