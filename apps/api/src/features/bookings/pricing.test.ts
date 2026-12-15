import { describe, expect, it } from 'vitest';

import { platformCommission, withConvenienceFee } from '@/features/bookings/pricing';

describe('booking prices', () => {
  it('adds a 10% convenience fee', () => {
    expect(withConvenienceFee(40_000)).toEqual({
      subtotalMinor: 40_000,
      convenienceFeeMinor: 4_000,
      totalMinor: 44_000,
    });
  });

  it('always gives whole minor units', () => {
    expect(withConvenienceFee(19_999)).toEqual({ subtotalMinor: 19_999, convenienceFeeMinor: 2_000, totalMinor: 21_999 });
    expect(platformCommission(19_999, 1_250)).toBe(2_500);
  });
});
