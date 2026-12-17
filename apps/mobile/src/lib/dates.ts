const LOCAL_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseLocalDate(localDate: string): Date | null {
  const match = LOCAL_DATE.exec(localDate);
  return match ? new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]))) : null;
}

export function nextLocalDates(localDate: string, count: number): string[] {
  const start = parseLocalDate(localDate);
  if (!start) return [];
  return Array.from({ length: count }, (_, index) =>
    new Date(start.getTime() + index * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  );
}

export function localDateParts(localDate: string, locale: string): { weekday: string; day: string; month: string } {
  const date = parseLocalDate(localDate);
  if (!date) return { weekday: '', day: localDate, month: '' };
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(date);
  return { weekday: part({ weekday: 'short' }), day: part({ day: 'numeric' }), month: part({ month: 'short' }) };
}

function wallClock(instant: Date, timeZone?: string): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    timeZone,
  }).format(instant);
}

function zoneSuffix(instant: Date, timeZone: string): string {
  if (wallClock(instant) === wallClock(instant, timeZone)) return '';
  const zone = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', timeZone, timeZoneName: 'short' })
    .formatToParts(instant)
    .find((part) => part.type === 'timeZoneName');
  return zone ? ` ${zone.value}` : '';
}

export function formatShowTime(startsAt: string, timeZone: string, locale: string): string {
  const instant = new Date(startsAt);
  const time = new Intl.DateTimeFormat(locale, {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
    timeZone,
  }).format(instant);
  return `${time}${zoneSuffix(instant, timeZone)}`;
}

export function formatShowDay(startsAt: string, timeZone: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone,
  }).format(new Date(startsAt));
}

export function formatLocalDate(localDate: string, locale: string): string {
  const date = parseLocalDate(localDate);
  if (!date) return localDate;
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(
    date,
  );
}

export function formatCountdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function splitMinutes(total: number): { hours: number; minutes: number } {
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}

export function formatMonth(month: string, locale: string): string {
  const date = parseLocalDate(`${month}-01`);
  if (!date) return month;
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);
}
