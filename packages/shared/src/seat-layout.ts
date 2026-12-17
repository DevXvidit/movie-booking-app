import { z } from 'zod';

import { seatTypeSchema, type SeatType } from './enums';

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

type LayoutSeat = {
  rowLabel: string;
  number: number;
  gridRow: number;
  gridCol: number;
  seatType: SeatType;
};

type BuiltLayout = {
  gridRows: number;
  gridCols: number;
  seats: LayoutSeat[];
};

export function buildSeatsFromTemplate(template: SeatLayoutTemplate): BuiltLayout {
  const widest = Math.max(...template.rows.map((row) => row.seats));
  const aisles = [...new Set(template.aisleAfter)].filter((position) => position < widest);
  const aislesBefore = (position: number) => aisles.filter((aisle) => aisle <= position).length;

  const seats: LayoutSeat[] = [];
  let gridRow = 0;

  template.rows.forEach((row, index) => {
    if (index > 0 && row.gapBefore) gridRow += 1;
    const offset = Math.floor((widest - row.seats) / 2);

    for (let seat = 0; seat < row.seats; seat += 1) {
      const position = offset + seat;
      seats.push({
        rowLabel: row.label,
        number: seat + 1,
        gridRow,
        gridCol: position + aislesBefore(position),
        seatType: row.seatType,
      });
    }
    gridRow += 1;
  });

  return { gridRows: gridRow, gridCols: widest + aisles.length, seats };
}
