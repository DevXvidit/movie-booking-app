import { describe, expect, it } from 'vitest';

import { checkInTiming } from '@/features/check-in/service';

const show = { startsAt: new Date('2026-12-18T11:30:00Z'), endsAt: new Date('2026-12-18T14:02:00Z') };

describe('checkInTiming', () => {
  it.each([
    ['2026-12-17T11:30:00Z', 'too_early'],
    ['2026-12-18T08:29:59Z', 'too_early'],
    ['2026-12-18T08:30:00Z', 'open'],
    ['2026-12-18T14:01:59Z', 'open'],
    ['2026-12-18T14:02:00Z', 'show_over'],
  ])('at %s is %s', (now, expected) => {
    expect(checkInTiming(show, new Date(now))).toBe(expected);
  });
});
