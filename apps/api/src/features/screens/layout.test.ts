import { seatLayoutTemplateSchema } from '@movie-booking/shared';
import { describe, expect, it } from 'vitest';

import { buildSeatsFromTemplate } from '@/features/screens/layout';

const template = seatLayoutTemplateSchema.parse({
  rows: [
    { label: 'A', seats: 6, seatType: 'regular' },
    { label: 'B', seats: 8, seatType: 'regular' },
    { label: 'C', seats: 8, seatType: 'premium', gapBefore: true },
  ],
  aisleAfter: [4],
});

describe('buildSeatsFromTemplate', () => {
  const layout = buildSeatsFromTemplate(template);

  it('makes one seat per template seat', () => {
    expect(layout.seats).toHaveLength(22);
  });

  it('sizes the grid with aisles and row gaps', () => {
    expect(layout.gridCols).toBe(9);
    expect(layout.gridRows).toBe(4);
  });

  it('skips the aisle column and centers shorter rows', () => {
    const rowB = layout.seats.filter((seat) => seat.rowLabel === 'B').map((seat) => seat.gridCol);
    expect(rowB).toEqual([0, 1, 2, 3, 5, 6, 7, 8]);

    const rowA = layout.seats.filter((seat) => seat.rowLabel === 'A').map((seat) => seat.gridCol);
    expect(rowA).toEqual([1, 2, 3, 5, 6, 7]);
  });

  it('leaves an empty grid row before a gapped row', () => {
    const rowC = layout.seats.find((seat) => seat.rowLabel === 'C');
    expect(rowC?.gridRow).toBe(3);
    expect(rowC?.seatType).toBe('premium');
  });

  it('never puts two seats in one cell', () => {
    const cells = new Set(layout.seats.map((seat) => `${seat.gridRow}:${seat.gridCol}`));
    expect(cells.size).toBe(layout.seats.length);
  });

  it('rejects duplicate row labels', () => {
    const result = seatLayoutTemplateSchema.safeParse({
      rows: [
        { label: 'A', seats: 4, seatType: 'regular' },
        { label: 'A', seats: 4, seatType: 'regular' },
      ],
    });
    expect(result.success).toBe(false);
  });
});
