import { overlaps, type Range } from "./time";

const OFFSET = "-03:00";

export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00${OFFSET}`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function weekdayOf(dateString: string): number {
  return new Date(`${dateString}T12:00:00${OFFSET}`).getUTCDay();
}

export function localMinuteToDate(dateString: string, minute: number): Date {
  const midnight = new Date(`${dateString}T00:00:00${OFFSET}`);
  return new Date(midnight.getTime() + minute * 60_000);
}

export function todayString(now: Date = new Date()): string {
  return new Date(now.getTime() - 3 * 60 * 60_000).toISOString().slice(0, 10);
}

export function addDays(dateString: string, days: number): string {
  const noon = new Date(`${dateString}T12:00:00${OFFSET}`);
  return todayString(new Date(noon.getTime() + days * 86_400_000));
}

export function minutesSinceLocalMidnight(
  instant: Date,
  dateString: string,
): number {
  return Math.floor(
    (instant.getTime() - localMinuteToDate(dateString, 0).getTime()) / 60_000,
  );
}

type SlotInput = {
  working: Range[];
  busy: Range[];
  durationMinutes: number;
  stepMinutes?: number;
  earliestMinute?: number;
};

export function generateSlots({
  working,
  busy,
  durationMinutes,
  stepMinutes = 30,
  earliestMinute = 0,
}: SlotInput): number[] {
  if (!Number.isInteger(durationMinutes) || durationMinutes <= 0) {
    throw new RangeError("durationMinutes must be a positive integer");
  }
  if (!Number.isInteger(stepMinutes) || stepMinutes <= 0) {
    throw new RangeError("stepMinutes must be a positive integer");
  }

  const slots = new Set<number>();

  for (const range of working) {
    for (
      let start = range.start;
      start + durationMinutes <= range.end;
      start += stepMinutes
    ) {
      if (start < earliestMinute) continue;
      const candidate = { start, end: start + durationMinutes };
      if (!busy.some((occupied) => overlaps(candidate, occupied))) {
        slots.add(start);
      }
    }
  }

  return [...slots].sort((a, b) => a - b);
}
