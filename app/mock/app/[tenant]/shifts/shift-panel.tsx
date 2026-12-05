'use client';

import { Plus, Trash2 } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Button } from '@/components/sapio/button';
import { Field } from '@/components/sapio/form';
import { SidePanel } from '@/components/sapio/side-panel';
import { Tip } from '@/components/sapio/tooltip';
import type { Appointment, Branch, LocalTime, Shift, TenantFixture } from '@/mock/fixtures';
import { branchWindows } from '@/mock/hours';
import { affectedByShifts } from '@/mock/leave';
import { parseTime } from '@/mock/placement';
import { branchOpenIntervals } from '@/mock/rota';
import { lookups } from '@/mock/reception';
import {
  clockText,
  DEFAULT_REPEAT_WEEKS,
  hasRota,
  MAX_BLOCKS_PER_DAY,
  MAX_REPEAT_WEEKS,
  normalizeDayBlocks,
  repeatDates,
  type BlockError,
  type DayBlock,
} from '@/mock/shift-rules';
import { minutesOfDay, shiftsOf } from '@/mock/shifts';
import { formatDay, formatTime } from '@/mock/time';

let blockKey = 0;

interface Draft {
  key: number;
  from: string;
  to: string;
}

/** One person on one date whose shift changes, with the appointments left outside it. */
export interface CellChange {
  resourceId: string;
  date: string;
  appointments: Appointment[];
  /** "Còn làm 10:00–15:00", or "Nghỉ cả ngày". */
  reason: string;
}

/** A typed time as minutes of the day; `24` is the end of the day and only fits "Đến". */
function typedMinutes(text: string, allow24: boolean): number | null {
  if (allow24 && /^\s*24\s*(?:[:.hH]\s*(?:00)?)?\s*$/.test(text)) return 1440;
  return parseTime(text);
}

const PROBLEM_TEXT: Record<BlockError['problem'], string> = {
  format: 'Nhập giờ dạng 10:00.',
  step: 'Phút theo bước 5. Ví dụ: 10:05.',
  order: 'Giờ kết thúc phải sau giờ bắt đầu.',
  overlap: 'Các khung giờ trong ngày không được chồng nhau.',
  too_many: `Tối đa ${MAX_BLOCKS_PER_DAY} khung mỗi ngày.`,
};

/**
 * The shifts of one person on one day, in the panel beside the grid (MH-38): several blocks,
 * "Áp cho mọi Thứ … trong n tuần", and a warning for the appointments a shorter shift leaves
 * without anyone (BR-35).
 */
export function ShiftPanel({
  fixture,
  branch,
  rowIds,
  current,
  appointments,
  resourceId,
  date,
  lastDate,
  draftMode,
  onClose,
  onSave,
}: {
  fixture: TenantFixture;
  /** The branch whose rota this is. */
  branch: Branch;
  /** The people on the grid: a day is arranged when one of them has a block (BR-96.8). */
  rowIds: readonly string[];
  /** The shifts as they stand, with any copy not yet saved. */
  current: Shift[];
  appointments: Appointment[];
  resourceId: string;
  date: string;
  /** The last date that can be changed (BR-96.10). */
  lastDate: string;
  /** A copy of last week is waiting: the panel changes it, and nothing is saved yet. */
  draftMode: boolean;
  onClose: () => void;
  onSave: (next: Shift[], changes: CellChange[]) => void;
}) {
  const uid = useId();
  const L = lookups(fixture);
  const person = fixture.staff.find((s) => s.resourceId === resourceId);
  const name = person?.profile.displayName ?? '';
  const weekday = formatDay(date).split(',')[0] ?? '';

  const rotaNow = hasRota(rowIds.map((id) => shiftsOf(current, id, date)));
  const opening = branchWindows(branch, date);
  const own = useMemo(() => {
    const saved = shiftsOf(current, resourceId, date);
    // A day nobody arranged: the person works the opening hours, so that is where editing starts.
    const first = opening[0];
    const last = opening.at(-1);
    const blocks =
      !rotaNow && first && last
        ? [{ start: first.open, end: last.close }]
        : saved.map((s) => ({ start: s.start, end: s.end }));
    return blocks.map((b): Draft => ({ key: ++blockKey, from: b.start, to: b.end }));
    // The panel starts from the saved blocks of the cell it opened on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourceId, date]);
  const [blocks, setBlocks] = useState<Draft[]>(own);
  const [everyWeek, setEveryWeek] = useState(false);
  const [weeksText, setWeeksText] = useState(String(DEFAULT_REPEAT_WEEKS));
  const patch = (key: number, change: Partial<Draft>) =>
    setBlocks((list) => list.map((b) => (b.key === key ? { ...b, ...change } : b)));

  // ---- Validation (BR-96.6) ----
  const fieldError: Record<string, string> = {};
  const typed: DayBlock[] = blocks.map((b) => {
    const from = typedMinutes(b.from, false);
    const to = typedMinutes(b.to, true);
    if (from === null) fieldError[`${b.key}a`] = PROBLEM_TEXT.format;
    if (to === null) fieldError[`${b.key}b`] = PROBLEM_TEXT.format;
    return { start: from === null ? '' : clockText(from), end: to === null ? '' : clockText(to) };
  });
  const checked = normalizeDayBlocks(typed);
  let listError: string | undefined;
  if (!checked.ok) {
    for (const e of checked.errors) {
      const key = blocks[e.index]?.key;
      if (e.field === 'blocks' || key === undefined) listError = PROBLEM_TEXT[e.problem];
      else if (e.problem !== 'format') {
        fieldError[`${key}${e.field === 'start' ? 'a' : 'b'}`] ??= PROBLEM_TEXT[e.problem];
      }
    }
  }
  const valid = checked.ok;
  const newBlocks = checked.ok ? checked.blocks : [];

  // ---- Dates the change covers (BR-96.13) ----
  const weeks = /^\d+$/.test(weeksText.trim()) ? Number(weeksText) : NaN;
  const weeksError =
    everyWeek && !draftMode && !(weeks >= 1 && weeks <= MAX_REPEAT_WEEKS)
      ? `Nhập số tuần từ 1 đến ${MAX_REPEAT_WEEKS}.`
      : undefined;
  const repeat = useMemo(
    () =>
      everyWeek && !draftMode && !weeksError
        ? repeatDates({
            date,
            weeks,
            lastDate,
            isClosed: (d) => branchWindows(branch, d).length === 0,
          })
        : { dates: [date], skipped: [] },
    [everyWeek, draftMode, weeksError, date, weeks, lastDate, branch],
  );
  const dates = repeat.dates;

  // ---- The shifts after the change, and what it leaves outside ----
  const next = useMemo(() => {
    const kept = current.filter((s) => !(s.resourceId === resourceId && dates.includes(s.date)));
    return [
      ...kept,
      ...dates.flatMap((d) =>
        newBlocks.map((b): Shift => ({
          resourceId,
          date: d,
          start: b.start as LocalTime,
          end: b.end as LocalTime,
        })),
      ),
    ];
    // `newBlocks` follows `blocks`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, resourceId, dates, JSON.stringify(newBlocks)]);

  // A day that was nobody's to arrange makes the others rest once one person has a block, so the
  // people of the grid are all looked at, not only the one being edited.
  const changes: CellChange[] = useMemo(() => {
    if (!valid || draftMode) return [];
    return dates.flatMap((d) => {
      const open = branchOpenIntervals(branch, d);
      if (open.length === 0) return [];
      const rota = hasRota(rowIds.map((id) => shiftsOf(next, id, d)));
      return rowIds.flatMap((id) => {
        const affected = affectedByShifts({
          appointments,
          shiftsAfter: next,
          resourceId: id,
          date: d,
          open,
          rota,
        });
        if (affected.length === 0) return [];
        return [
          {
            resourceId: id,
            date: d,
            appointments: affected,
            reason:
              id !== resourceId
                ? 'Ngày đã xếp ca, người này không có ca'
                : newBlocks.length > 0
                  ? `Còn làm ${newBlocks.map((b) => `${b.start}–${b.end}`).join(', ')}`
                  : 'Nghỉ cả ngày',
          },
        ];
      });
    });
  }, [valid, draftMode, dates, branch, rowIds, appointments, next, resourceId, newBlocks]);
  const affected = changes.flatMap((c) => c.appointments.map((appt) => ({ change: c, appt })));
  const onlyOwn = affected.every(({ change }) => change.resourceId === resourceId);
  const lastEnd = newBlocks.at(-1)?.end;
  const allAfterEnd =
    lastEnd !== undefined &&
    onlyOwn &&
    affected.every(({ appt }) => minutesOfDay(formatTime(appt.startAt)) >= minutesOfDay(lastEnd));
  const nameOf = (id: string) =>
    fixture.staff.find((s) => s.resourceId === id)?.profile.displayName ?? '';

  // BR-96.8: the last block of the day goes, so the day returns to the opening hours.
  const emptiesDay =
    valid &&
    newBlocks.length === 0 &&
    rotaNow &&
    !hasRota(rowIds.filter((id) => id !== resourceId).map((id) => shiftsOf(current, id, date)));

  const saveLabel = draftMode
    ? 'Cập nhật bản nháp'
    : affected.length > 0
      ? `Lưu và xếp lại ${affected.length} lịch`
      : 'Lưu';
  const canSave = valid && !weeksError;

  return (
    <SidePanel
      title={`${name} · ${formatDay(date).replace(',', '')}`}
      onClose={onClose}
      className="min-[1200px]:basis-80! min-[1200px]:max-w-80!"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Hủy
          </Button>
          <Button variant="primary" disabled={!canSave} onClick={() => onSave(next, changes)}>
            {saveLabel}
          </Button>
        </>
      }
    >
      {!rotaNow && (
        <div className="sp-banner sp-banner--warning rounded-(--radius-md)!" role="note">
          <span className="sp-banner__text">
            {weekday} {formatDay(date).slice(-5)} chưa xếp ca nên mọi người làm theo giờ mở cửa. Lưu
            ca cho {name} thì những người khác nghỉ ngày này cho tới khi bạn xếp ca cho họ.
          </span>
        </div>
      )}
      {blocks.map((block, i) => (
        <div key={block.key} className="flex items-start gap-(--space-2)">
          <div className="w-[110px]">
            <Field id={`${uid}-a${i}`} label="Từ" error={fieldError[`${block.key}a`]}>
              <input
                id={`${uid}-a${i}`}
                inputMode="numeric"
                value={block.from}
                aria-invalid={fieldError[`${block.key}a`] ? true : undefined}
                onChange={(e) => patch(block.key, { from: e.target.value })}
                onBlur={() => {
                  const minutes = typedMinutes(block.from, false);
                  if (minutes !== null) patch(block.key, { from: clockText(minutes) });
                }}
              />
            </Field>
          </div>
          <div className="w-[110px]">
            <Field id={`${uid}-b${i}`} label="Đến" error={fieldError[`${block.key}b`]}>
              <input
                id={`${uid}-b${i}`}
                inputMode="numeric"
                value={block.to}
                aria-invalid={fieldError[`${block.key}b`] ? true : undefined}
                onChange={(e) => patch(block.key, { to: e.target.value })}
                onBlur={() => {
                  const minutes = typedMinutes(block.to, true);
                  if (minutes !== null) patch(block.key, { to: clockText(minutes) });
                }}
              />
            </Field>
          </div>
          <Tip label="Xóa khung này">
            <button
              type="button"
              className="sp-icon-btn mt-6"
              aria-label="Xóa khung này"
              onClick={() => setBlocks((list) => list.filter((b) => b.key !== block.key))}
            >
              <Trash2 size={16} aria-hidden="true" />
            </button>
          </Tip>
        </div>
      ))}
      {blocks.length === 0 && <p className="sp-panel__note">Nghỉ cả ngày. Thêm khung để xếp ca.</p>}
      {listError && (
        <p className="sp-field__help m-0" role="alert" style={{ color: 'var(--danger)' }}>
          {listError}
        </p>
      )}
      {blocks.length < MAX_BLOCKS_PER_DAY && (
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() =>
            setBlocks((list) => [...list, { key: ++blockKey, from: '09:00', to: '12:00' }])
          }
        >
          <Plus size={16} aria-hidden="true" />
          Thêm khung trong ngày
        </Button>
      )}
      {emptiesDay && (
        <div className="sp-banner sp-banner--warning rounded-(--radius-md)!" role="note">
          <span className="sp-banner__text">
            Không còn ai có ca ngày này, nên mọi người làm theo giờ mở cửa.
          </span>
        </div>
      )}
      {affected.length > 0 && (
        <>
          <div className="sp-banner sp-banner--warning rounded-(--radius-md)!" role="alert">
            <span className="sp-banner__text">
              <strong>
                {affected.length} lịch{onlyOwn ? ` của ${name}` : ''}{' '}
                {allAfterEnd ? `sau ${lastEnd}` : onlyOwn ? 'ngoài ca mới' : ''} sẽ không còn người
                làm:
              </strong>
              {affected.map(({ change, appt }) => (
                <span key={appt.id} className="sp-num block">
                  {dates.length > 1 ? `${formatDay(change.date).slice(-5)} ` : ''}
                  {formatTime(appt.startAt)} {L.who(appt)} ·{' '}
                  {appt.items.map((i) => L.variant(i.serviceVariantId)?.shortName ?? '').join(', ')}{' '}
                  ·{' '}
                  {appt.items.some((i) => i.staffChoice === 'chosen')
                    ? `chọn ${nameOf(change.resourceId)}`
                    : 'Bất kỳ ai'}
                </span>
              ))}
            </span>
          </div>
          <p className="sp-panel__note">
            Lưu ca này thì {affected.length === 1 ? 'lịch' : `${affected.length} lịch`} trên chuyển
            sang danh sách &quot;Cần xếp lại&quot;, xử lý như nghỉ phép (BR-35).
          </p>
        </>
      )}
      {!draftMode && (
        <div className="flex flex-col gap-(--space-2)">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <label className="sp-check">
              <input
                type="checkbox"
                checked={everyWeek}
                onChange={(e) => setEveryWeek(e.target.checked)}
              />
              <span>Áp cho mọi {weekday} trong</span>
            </label>
            <input
              aria-label="Số tuần"
              inputMode="numeric"
              disabled={!everyWeek}
              value={weeksText}
              aria-invalid={weeksError ? true : undefined}
              onChange={(e) => setWeeksText(e.target.value)}
              className="h-8 w-14 rounded-(--radius-xs) border border-(--line) bg-(--surface) px-2 text-center disabled:opacity-50"
            />
            <span>tuần</span>
          </div>
          {weeksError && (
            <p className="sp-field__help m-0" role="alert" style={{ color: 'var(--danger)' }}>
              {weeksError}
            </p>
          )}
          {everyWeek && !weeksError && (
            <p className="sp-panel__note m-0">
              Áp cho {dates.length} ngày:{' '}
              {dates.map((d) => d.slice(8) + '/' + d.slice(5, 7)).join(', ')}.
              {repeat.skipped
                .filter((s) => s.reason === 'closed')
                .map((s) => ` Bỏ qua ${s.date.slice(8)}/${s.date.slice(5, 7)} (đóng cửa).`)
                .join('')}
              {repeat.skipped
                .filter((s) => s.reason === 'too_far')
                .map((s) => ` Bỏ qua ${s.date.slice(8)}/${s.date.slice(5, 7)} (quá 12 tuần).`)
                .join('')}
            </p>
          )}
        </div>
      )}
    </SidePanel>
  );
}
