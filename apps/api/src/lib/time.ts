import { TZDate } from '@date-fns/tz';
import { format } from 'date-fns';

const LOCAL_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const LOCAL_TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;

const IANA_NAME = /^(UTC|[A-Z][A-Za-z_-]+(\/[A-Za-z0-9_+-]+)+)$/;

export function isValidTimeZone(timeZone: string): boolean {
  if (!IANA_NAME.test(timeZone)) return false;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

function assertTimeZone(timeZone: string) {
  if (!isValidTimeZone(timeZone)) throw new RangeError(`Unknown time zone: ${timeZone}`);
}

function parseLocalDate(localDate: string) {
  const match = LOCAL_DATE.exec(localDate);
  if (!match) throw new RangeError(`Expected a date like 2026-12-14, got ${localDate}`);
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

function parseLocalTime(localTime: string) {
  const match = LOCAL_TIME.exec(localTime);
  if (!match) throw new RangeError(`Expected a time like 19:30, got ${localTime}`);
  return { hours: Number(match[1]), minutes: Number(match[2]) };
}

export function localDateToday(timeZone: string, now: Date = new Date()): string {
  assertTimeZone(timeZone);
  return format(new TZDate(now, timeZone), 'yyyy-MM-dd');
}

export function addLocalDays(localDate: string, days: number): string {
  const { year, month, day } = parseLocalDate(localDate);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function localToUtc(localDate: string, localTime: string, timeZone: string): Date {
  assertTimeZone(timeZone);
  const { year, month, day } = parseLocalDate(localDate);
  const { hours, minutes } = parseLocalTime(localTime);
  return new Date(new TZDate(year, month - 1, day, hours, minutes, timeZone).getTime());
}

export function localDayRange(localDate: string, timeZone: string): { start: Date; end: Date } {
  return {
    start: localToUtc(localDate, '00:00', timeZone),
    end: localToUtc(addLocalDays(localDate, 1), '00:00', timeZone),
  };
}
