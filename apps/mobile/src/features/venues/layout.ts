import type { PartnerCinema, ScreenDetails, SeatLayoutTemplate, SeatType } from '@movie-booking/shared';

export type AisleChoice = 'none' | 'middle' | 'sides';

export type LayoutChoice = { rows: Record<SeatType, number>; seatsPerRow: number; aisle: AisleChoice };

const ROW_LABELS = [...'ABCDEFGHJKLMNPQRSTUVWXYZ'];
const FRONT_TO_BACK: SeatType[] = ['regular', 'premium', 'recliner'];

export const MAX_ROWS = ROW_LABELS.length;
export const MIN_SEATS_PER_ROW = 4;
export const MAX_SEATS_PER_ROW = 30;

export const hallSizes = ['small', 'standard', 'large', 'luxe'] as const;

export const hallLayouts: Record<(typeof hallSizes)[number], LayoutChoice> = {
  small: { rows: { regular: 5, premium: 2, recliner: 0 }, seatsPerRow: 10, aisle: 'middle' },
  standard: { rows: { regular: 6, premium: 3, recliner: 0 }, seatsPerRow: 14, aisle: 'sides' },
  large: { rows: { regular: 8, premium: 4, recliner: 0 }, seatsPerRow: 20, aisle: 'sides' },
  luxe: { rows: { regular: 0, premium: 4, recliner: 2 }, seatsPerRow: 12, aisle: 'middle' },
};

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const isNameTaken = (name: string, screens: PartnerCinema['screens']) =>
  screens.some((screen) => sameName(screen.name, name));

export function suggestScreenName(screens: PartnerCinema['screens']): string {
  let number = 1;
  while (isNameTaken(`Audi ${number}`, screens)) number += 1;
  return `Audi ${number}`;
}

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

export function layoutChoiceOf({ gridCols, seats }: ScreenDetails): LayoutChoice {
  const rowsOf = (type: SeatType) =>
    new Set(seats.filter(({ seatType }) => seatType === type).map(({ gridRow }) => gridRow)).size;
  const seatsByRow = new Map<number, number>();
  for (const { gridRow } of seats) seatsByRow.set(gridRow, (seatsByRow.get(gridRow) ?? 0) + 1);
  const widest = Math.max(...seatsByRow.values());
  const aisles = gridCols - widest;
  return {
    rows: { regular: rowsOf('regular'), premium: rowsOf('premium'), recliner: rowsOf('recliner') },
    seatsPerRow: Math.min(MAX_SEATS_PER_ROW, Math.max(MIN_SEATS_PER_ROW, widest)),
    aisle: aisles === 0 ? 'none' : aisles === 1 ? 'middle' : 'sides',
  };
}
