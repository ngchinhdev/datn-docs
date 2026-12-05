/*
 * The rules of a rota that do not depend on a screen (BR-96): the blocks of one day, who works
 * when, the hours nobody covers, the weeks that can be seen and changed. Pure; imports only
 * types and pure modules, so Node can run it (scripts/check-shop.ts). Hours are minutes since
 * 00:00 of the local day, 0 to 1440.
 */
import { length, normalize, subtract, union, type Interval } from './intervals.ts';
import { addDays, weekdayOf } from './time.ts';

/** Blocks start and end on a multiple of five minutes (BR-96.6). */
export const SHIFT_STEP_MINUTES = 5;
/** Blocks of one person in one day, after touching blocks are joined (BR-96.6). */
export const MAX_BLOCKS_PER_DAY = 3;
/** The last date that can be changed is today plus 12 weeks (BR-96.10). */
export const EDITABLE_DAYS = 84;
/** A week can be looked at up to 52 weeks back (BR-96.9). */
export const WEEKS_BACK = 52;
export const MAX_REPEAT_WEEKS = 12;
export const DEFAULT_REPEAT_WEEKS = 4;

/** One block of a day: local `HH:mm`; `end` may be `24:00`. */
export interface DayBlock {
  start: string;
  end: string;
}

/** Minutes of `HH:mm`; `24:00` only when `allow24`; `null` when it is not a time. */
export function clockMinutes(text: string, allow24 = false): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(text);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (minutes > 59) return null;
  if (hours === 24) return allow24 && minutes === 0 ? 1440 : null;
  return hours > 23 ? null : hours * 60 + minutes;
}

/** `HH:mm` of a minute count of the day, `24:00` for 1440. */
export const clockText = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

export interface BlockError {
  /** Index in the list given, of the block the error is on. */
  index: number;
  field: 'start' | 'end' | 'blocks';
  problem: 'format' | 'step' | 'order' | 'overlap' | 'too_many';
}

export type NormalizedBlocks =
  { ok: true; blocks: DayBlock[] } | { ok: false; errors: BlockError[] };

/**
 * BR-96.6: checks the blocks of one person in one day and returns them in time order with
 * touching blocks joined; or the errors, on the field the API reports them at.
 */
export function normalizeDayBlocks(blocks: readonly DayBlock[]): NormalizedBlocks {
  const errors: BlockError[] = [];
  const valid: { index: number; start: number; end: number }[] = [];
  blocks.forEach((block, index) => {
    const start = clockMinutes(block.start);
    const end = clockMinutes(block.end, true);
    let ok = true;
    if (start === null) {
      errors.push({ index, field: 'start', problem: 'format' });
      ok = false;
    } else if (start % SHIFT_STEP_MINUTES !== 0) {
      errors.push({ index, field: 'start', problem: 'step' });
      ok = false;
    }
    if (end === null) {
      errors.push({ index, field: 'end', problem: 'format' });
      ok = false;
    } else if (end % SHIFT_STEP_MINUTES !== 0) {
      errors.push({ index, field: 'end', problem: 'step' });
      ok = false;
    }
    if (ok && start !== null && end !== null) {
      if (end <= start) errors.push({ index, field: 'end', problem: 'order' });
      else valid.push({ index, start, end });
    }
  });
  valid.sort((a, b) => a.start - b.start || a.end - b.end);
  const joined: { start: number; end: number }[] = [];
  for (const block of valid) {
    const last = joined.at(-1);
    if (last && block.start < last.end) {
      errors.push({ index: block.index, field: 'start', problem: 'overlap' });
    } else if (last && block.start === last.end) {
      last.end = block.end;
    } else {
      joined.push({ start: block.start, end: block.end });
    }
  }
  if (errors.length === 0 && joined.length > MAX_BLOCKS_PER_DAY) {
    errors.push({ index: 0, field: 'blocks', problem: 'too_many' });
  }
  if (errors.length > 0) return { ok: false, errors };
  return {
    ok: true,
    blocks: joined.map((b) => ({ start: clockText(b.start), end: clockText(b.end) })),
  };
}

/** The blocks as hours of the day. */
export const blockHours = (blocks: readonly DayBlock[]): Interval[] =>
  normalize(
    blocks.flatMap((b): Interval[] => {
      const start = clockMinutes(b.start);
      const end = clockMinutes(b.end, true);
      return start !== null && end !== null ? [[start, end]] : [];
    }),
  );

/**
 * BR-96.8: a day is arranged when somebody has a block. `blocksOfDay` holds the blocks of every
 * person of the branch for that day.
 */
export const hasRota = (blocksOfDay: readonly (readonly DayBlock[])[]) =>
  blocksOfDay.some((blocks) => blocks.length > 0);

/**
 * BR-96.8: when a person works on a day. An arranged day is their blocks; a day nobody has
 * arranged is the opening hours; a closed day is nothing.
 */
export function staffHours(args: {
  blocks: readonly DayBlock[];
  rota: boolean;
  open: readonly Interval[];
}): Interval[] {
  if (args.open.length === 0) return [];
  return args.rota ? blockHours(args.blocks) : normalize(args.open);
}

/** BR-35: the part of the opening hours that is nobody's working time. */
export function uncoveredOpenHours(args: {
  open: readonly Interval[];
  staff: readonly (readonly Interval[])[];
}): Interval[] {
  const covered = args.staff.reduce<Interval[]>((all, hours) => union(all, hours), []);
  return subtract(normalize(args.open), covered);
}

/** BR-96.11: minutes of a week, from the hours of one person on each of its days. */
export const weekMinutes = (days: readonly (readonly Interval[])[]) =>
  days.reduce((sum, hours) => sum + length(hours), 0);

/** The Monday of the week of a local date (BR-96.9). */
export const weekOf = (date: string) => addDays(date, -((weekdayOf(date) + 6) % 7));

/** BR-96.10: the dates that can be changed, before the branch's closed days are left out. */
export const editableRange = (today: string) => ({
  first: today,
  last: addDays(today, EDITABLE_DAYS),
});

/** BR-96.9: the Mondays of the first and the last week that can be looked at. */
export const viewableWeeks = (today: string) => ({
  first: addDays(weekOf(today), -7 * WEEKS_BACK),
  last: weekOf(editableRange(today).last),
});

export interface SkippedDate {
  date: string;
  reason: 'closed' | 'too_far';
}

/**
 * BR-96.13: the same weekday for `weeks` weeks in a row, the date itself included. A date past
 * `lastDate` or on a closed day is left out and named in `skipped`.
 */
export function repeatDates(args: {
  date: string;
  weeks: number;
  lastDate: string;
  isClosed: (date: string) => boolean;
}): { dates: string[]; skipped: SkippedDate[] } {
  const { date, weeks, lastDate, isClosed } = args;
  if (!Number.isInteger(weeks) || weeks < 1 || weeks > MAX_REPEAT_WEEKS) {
    throw new RangeError(`weeks must be 1 to ${MAX_REPEAT_WEEKS}`);
  }
  const dates: string[] = [];
  const skipped: SkippedDate[] = [];
  for (let k = 0; k < weeks; k++) {
    const next = addDays(date, 7 * k);
    if (next > lastDate) skipped.push({ date: next, reason: 'too_far' });
    else if (isClosed(next)) skipped.push({ date: next, reason: 'closed' });
    else dates.push(next);
  }
  return { dates, skipped };
}
