import { z } from 'zod';

import { seatTypeSchema } from './enums';

export const MAX_SEATS_PER_BOOKING = 10;
export const HOLD_MINUTES = 8;

const seatAvailabilitySchema = z.enum(['available', 'taken']);

const mapSeatSchema = z.object({
  id: z.uuid(),
  rowLabel: z.string(),
  number: z.number().int(),
  gridRow: z.number().int(),
  gridCol: z.number().int(),
  seatType: seatTypeSchema,
  isAccessible: z.boolean(),
  availability: seatAvailabilitySchema,
});

export const seatMapSchema = z.object({
  gridRows: z.number().int().positive(),
  gridCols: z.number().int().positive(),
  seats: z.array(mapSeatSchema),
});

export const holdSeatsBodySchema = z.object({
  seatIds: z
    .array(z.uuid())
    .min(1)
    .max(MAX_SEATS_PER_BOOKING)
    .refine((ids) => new Set(ids).size === ids.length, 'must not repeat a seat'),
});

export const holdIdParamsSchema = z.object({ id: z.uuid() });

export const seatHoldSchema = z.object({
  id: z.uuid(),
  showtimeId: z.uuid(),
  secondsLeft: z.number().int().nonnegative(),
  currency: z.string(),
  subtotalMinor: z.number().int().positive(),
  convenienceFeeMinor: z.number().int().nonnegative(),
  totalMinor: z.number().int().positive(),
  seats: z.array(
    z.object({
      id: z.uuid(),
      label: z.string(),
      seatType: seatTypeSchema,
      priceMinor: z.number().int().positive(),
    }),
  ),
});

export const currentHoldSchema = z.object({ hold: seatHoldSchema.nullable() });

export const seatsChangedSchema = z.object({
  showtimeId: z.uuid(),
  changes: z.array(z.object({ seatId: z.uuid(), availability: seatAvailabilitySchema })),
});

export const seatEvents = { watch: 'seats:watch', changed: 'seats:changed' } as const;

export type MapSeat = z.infer<typeof mapSeatSchema>;
export type SeatMap = z.infer<typeof seatMapSchema>;
export type SeatHold = z.infer<typeof seatHoldSchema>;
export type CurrentHold = z.infer<typeof currentHoldSchema>;
export type SeatsChanged = z.infer<typeof seatsChangedSchema>;
