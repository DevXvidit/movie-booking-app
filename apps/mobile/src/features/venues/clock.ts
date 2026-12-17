export const periods = ['AM', 'PM'] as const;

const MINUTE_STEP = 5;
const pad = (value: number) => String(value).padStart(2, '0');

export const hours = Array.from({ length: 12 }, (_, index) => String(index || 12));
export const minutes = Array.from({ length: 60 / MINUTE_STEP }, (_, index) => pad(index * MINUTE_STEP));

export type Clock = { hour: string; minute: string; period: (typeof periods)[number] };

export function clockOf(localTime: string): Clock {
  const [hour = 0, minute = 0] = localTime.split(':').map(Number);
  return {
    hour: String(hour % 12 || 12),
    minute: pad(minute - (minute % MINUTE_STEP)),
    period: hour < 12 ? 'AM' : 'PM',
  };
}

export function localTimeOf({ hour, minute, period }: Clock): string {
  return `${pad((Number(hour) % 12) + (period === 'PM' ? 12 : 0))}:${minute}`;
}
