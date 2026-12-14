import { describe, expect, it } from 'vitest';

import { addLocalDays, isValidTimeZone, localDateToday, localDayRange, localToUtc } from '@/lib/time';

describe('localToUtc', () => {
  it('turns 7:00 PM in Kolkata into 13:30 UTC', () => {
    expect(localToUtc('2026-12-14', '19:00', 'Asia/Kolkata').toISOString()).toBe('2026-12-14T13:30:00.000Z');
  });

  it('follows daylight saving time', () => {
    expect(localToUtc('2026-01-15', '19:00', 'America/New_York').toISOString()).toBe('2026-01-16T00:00:00.000Z');
    expect(localToUtc('2026-07-15', '19:00', 'America/New_York').toISOString()).toBe('2026-07-15T23:00:00.000Z');
  });

  it('rejects bad input', () => {
    expect(() => localToUtc('14-12-2026', '19:00', 'Asia/Kolkata')).toThrow(RangeError);
    expect(() => localToUtc('2026-12-14', '7pm', 'Asia/Kolkata')).toThrow(RangeError);
    expect(() => localToUtc('2026-12-14', '19:00', 'Mars/Olympus')).toThrow(RangeError);
  });
});

describe('localDateToday', () => {
  it('uses the cinema day, not the UTC day', () => {
    const now = new Date('2026-12-14T20:00:00Z');
    expect(localDateToday('Asia/Kolkata', now)).toBe('2026-12-15');
    expect(localDateToday('America/New_York', now)).toBe('2026-12-14');
  });
});

describe('localDayRange', () => {
  it('covers local midnight to the next local midnight', () => {
    const { start, end } = localDayRange('2026-12-14', 'Asia/Kolkata');
    expect(start.toISOString()).toBe('2026-12-13T18:30:00.000Z');
    expect(end.toISOString()).toBe('2026-12-14T18:30:00.000Z');
  });

  it('is 23 hours long on the day clocks go forward', () => {
    const { start, end } = localDayRange('2026-03-08', 'America/New_York');
    expect((end.getTime() - start.getTime()) / 3_600_000).toBe(23);
  });
});

describe('helpers', () => {
  it('adds days across month and year ends', () => {
    expect(addLocalDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addLocalDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('checks time zone names', () => {
    expect(isValidTimeZone('Asia/Kolkata')).toBe(true);
    expect(isValidTimeZone('IST')).toBe(false);
  });
});
