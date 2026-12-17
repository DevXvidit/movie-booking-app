import type { SeatType } from '@movie-booking/shared';

import type { Colors } from '@/constants/theme';

export function seatTypeColor(type: SeatType, colors: typeof Colors): string {
  return { regular: colors.seatRegular, premium: colors.seatPremium, recliner: colors.seatRecliner }[type];
}
