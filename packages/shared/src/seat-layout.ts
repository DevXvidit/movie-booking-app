import { z } from 'zod';

import { seatTypeSchema } from './enums';

const seatLayoutRowSchema = z.object({
  label: z.string().regex(/^[A-Z]{1,2}$/, 'Row labels are 1 or 2 capital letters'),
  seats: z.number().int().min(1).max(40),
  seatType: seatTypeSchema,
  gapBefore: z.boolean().default(false),
});

export const seatLayoutTemplateSchema = z
  .object({
    rows: z.array(seatLayoutRowSchema).min(1).max(30),
    aisleAfter: z.array(z.number().int().min(1)).default([]),
  })
  .refine((layout) => new Set(layout.rows.map((row) => row.label)).size === layout.rows.length, {
    message: 'Row labels must be unique',
    path: ['rows'],
  });

export type SeatLayoutTemplate = z.infer<typeof seatLayoutTemplateSchema>;
export type SeatLayoutTemplateInput = z.input<typeof seatLayoutTemplateSchema>;
