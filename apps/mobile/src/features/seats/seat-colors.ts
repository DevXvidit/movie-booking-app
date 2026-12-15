import type { SeatType } from '@movie-booking/shared';

import type { ThemeColors } from '@/constants/theme';

export function seatTypeColor(type: SeatType, colors: ThemeColors): string {
  return { regular: colors.seatRegular, premium: colors.seatPremium, recliner: colors.seatRecliner }[type];
}
