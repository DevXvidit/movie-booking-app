import type { SeatLayoutTemplate, SeatType } from '@movie-booking/shared';

export type AisleChoice = 'none' | 'middle' | 'sides';

export type LayoutChoice = { rows: Record<SeatType, number>; seatsPerRow: number; aisle: AisleChoice };

const ROW_LABELS = [...'ABCDEFGHJKLMNPQRSTUVWXYZ'];
const FRONT_TO_BACK: SeatType[] = ['regular', 'premium', 'recliner'];

export const MAX_ROWS = ROW_LABELS.length;
export const MIN_SEATS_PER_ROW = 4;
export const MAX_SEATS_PER_ROW = 30;

export const rowTotal = ({ rows }: LayoutChoice) => rows.regular + rows.premium + rows.recliner;

function aislesFor(aisle: AisleChoice, seats: number): number[] {
  if (aisle === 'none') return [];
  if (aisle === 'middle') return [Math.floor(seats / 2)];
  const side = Math.max(1, Math.floor(seats / 4));
  return [side, seats - side];
}

export function buildLayout({ rows, seatsPerRow, aisle }: LayoutChoice): SeatLayoutTemplate {
  const types = FRONT_TO_BACK.flatMap((type) => Array.from({ length: rows[type] }, () => type));
  return {
    rows: types.map((seatType, index) => ({
      label: ROW_LABELS[index] ?? '',
      seats: seatsPerRow,
      seatType,
      gapBefore: index > 0 && types[index - 1] !== seatType,
    })),
    aisleAfter: aislesFor(aisle, seatsPerRow),
  };
}
