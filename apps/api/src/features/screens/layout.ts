import type { SeatLayoutTemplate, SeatType } from '@movie-booking/shared';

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
