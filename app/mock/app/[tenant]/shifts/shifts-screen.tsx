'use client';

import { ChevronLeft, ChevronRight, Copy } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useAccountStore, workspaceBySlug } from '@/components/mock/account-store';
import { useScheduleStore } from '@/components/mock/schedule-store';
import { useStaffStore } from '@/components/mock/staff-store';
import { useAppHref } from '@/components/mock/use-app-href';
import { useLiveFixture } from '@/components/mock/use-live-fixture';
import { useQueryState } from '@/components/mock/use-query-state';
import { Button } from '@/components/sapio/button';
import { ConfirmDialog } from '@/components/sapio/confirm-dialog';
import { Field } from '@/components/sapio/form';
import {
  ShiftGrid,
  type ShiftCellData,
  type ShiftColumnData,
  type ShiftFooterCell,
  type ShiftRowData,
} from '@/components/sapio/shift-grid';
import { Tip } from '@/components/sapio/tooltip';
import { useToast } from '@/components/sapio/toast';
import { useMockNow } from '@/components/sapio/use-mock-now';
import { memberForRole } from '@/mock/account';
import type { Requeue, Shift } from '@/mock/fixtures';
import { branchWindows } from '@/mock/hours';
import { affectedByShifts } from '@/mock/leave';
import { normalize, subtract, type Interval } from '@/mock/intervals';
import { branchOpenIntervals } from '@/mock/rota';
import { staffRoleOf } from '@/mock/selection';
import {
  clockMinutes,
  clockText,
  editableRange,
  staffHours,
  uncoveredOpenHours,
  viewableWeeks,
  weekMinutes,
  weekOf,
  type DayBlock,
} from '@/mock/shift-rules';
import { windowsText } from '@/mock/shop';
import { shiftsOf } from '@/mock/shifts';
import { addDays, dayOfMonth, formatDay, localDate, weekdayShort } from '@/mock/time';
import { ShiftPanel, type CellChange } from './shift-panel';

let requeueSequence = 0;

const hoursText = (minutes: number) =>
  `${String(Math.round((minutes / 60) * 100) / 100).replace('.', ',')} giờ/tuần`;

/** `13/11`. */
const dayMonth = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

/**
 * Xếp ca (MH-38): the shifts of one branch for a week, one panel to edit a day, a copy of last
 * week, the opening hours nobody is on shift for (BR-96, BR-35).
 */
export function ShiftsScreen({ tenantSlug }: { tenantSlug: string }) {
  const fixture = useLiveFixture(tenantSlug);
  const {
    appointments,
    shifts,
    setShifts,
    rotaDays,
    markRota,
    requeues,
    addRequeues,
    removeRequeue,
    branch: firstBranch,
    extraBranches,
    resources,
  } = useScheduleStore();
  const { staff } = useStaffStore();
  const { members } = useAccountStore();
  const searchParams = useSearchParams();
  const appHref = useAppHref(tenantSlug);
  const toast = useToast();
  const now = useMockNow();
  const today = localDate(now);
  const { last: lastDate } = editableRange(today);
  const viewable = viewableWeeks(today);

  // ---- Who is looking, and the branches they may arrange (BR-96.1, BR-96.3) ----
  const role = staffRoleOf(searchParams.get('role'));
  const workspace = workspaceBySlug(tenantSlug);
  const me = workspace ? memberForRole(members, workspace.id, role) : undefined;
  const scope = useMemo(() => {
    const active = [firstBranch, ...extraBranches].filter((b) => !b.archivedAt);
    return role === 'manager' && me?.branchId ? active.filter((b) => b.id === me.branchId) : active;
  }, [firstBranch, extraBranches, role, me?.branchId]);
  const [branchParam, setBranchParam] = useQueryState('branch', scope[0]?.id ?? '');
  const branch = scope.find((b) => b.id === branchParam) ?? scope[0];

  // ---- The week (BR-96.9) ----
  const thisWeek = weekOf(today);
  const [weekParam, setWeekParam] = useQueryState('week', thisWeek);
  const asked = /^\d{4}-\d{2}-\d{2}$/.test(weekParam) ? weekOf(weekParam) : thisWeek;
  const weekStart = asked >= viewable.first && asked <= viewable.last ? asked : thisWeek;
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const range = `${dayMonth(days[0]!)}–${dayMonth(days[6]!)}`;

  // ---- The people of the grid (BR-96.4) ----
  const people = useMemo(
    () =>
      branch
        ? staff.filter((s) => resources.find((r) => r.id === s.resourceId)?.branchId === branch.id)
        : [],
    [staff, resources, branch],
  );
  const rowIds = useMemo(() => people.map((p) => p.resourceId), [people]);

  /** A copy of last week that is not saved yet. */
  const [draft, setDraft] = useState<{
    week: string;
    branchId: string;
    shifts: Shift[];
    /** The days the copy arranges (BR-96.14). */
    days: string[];
  } | null>(null);
  const draftOn = draft !== null && draft.week === weekStart && draft.branchId === branch?.id;
  const current = draftOn ? draft.shifts : shifts;
  const [selected, setSelected] = useState<{ rowId: string; date: string } | null>(null);
  const [leaving, setLeaving] = useState<(() => void) | null>(null);

  /** Asks first when a copy would be lost. */
  const leaveDraft = (go: () => void) => {
    if (draft) setLeaving(() => go);
    else go();
  };
  const goTo = (week: string) =>
    leaveDraft(() => {
      setDraft(null);
      setSelected(null);
      setWeekParam(week);
    });
  const pickBranch = (id: string) =>
    leaveDraft(() => {
      setDraft(null);
      setSelected(null);
      setBranchParam(id);
    });

  if (!branch) {
    return (
      <div className="sp-shell__content sp-shell__content--wide">
        <div className="sp-page-head">
          <h1 className="sp-page-head__title">Xếp ca</h1>
        </div>
        <p className="sp-page-head__sub m-0">Chưa có chi nhánh nào để xếp ca.</p>
      </div>
    );
  }

  // The functions below are hoisted, so the branch is named again once it is known to exist.
  const activeBranch = branch;

  // ---- What each day is (BR-96.8, BR-96.10) ----
  const dayInfo = days.map((date) => {
    const windows = branchWindows(branch, date);
    const closed = windows.length === 0;
    const blocksOf = (id: string): DayBlock[] =>
      closed ? [] : shiftsOf(current, id, date).map((s) => ({ start: s.start, end: s.end }));
    return {
      date,
      windows,
      closed,
      past: date < today,
      editable: !closed && date >= today && date <= lastDate,
      rota:
        !closed &&
        (rotaDays.includes(`${branch.id}|${date}`) || (draftOn && draft.days.includes(date))),
      blocksOf,
      open: normalize(
        windows.flatMap((w): Interval[] => {
          const from = clockMinutes(w.open);
          const to = clockMinutes(w.close, true);
          return from !== null && to !== null ? [[from, to]] : [];
        }),
      ),
    };
  });

  const leaveOn = (id: string, date: string) =>
    fixture.staffTimeOff.find(
      (t) => t.resourceId === id && t.date === date && t.status !== 'rejected',
    );
  /** The approved leave of a person on a day, as hours of the day (mock only). */
  const leaveHours = (id: string, date: string): Interval[] =>
    normalize(
      fixture.staffTimeOff
        .filter((t) => t.resourceId === id && t.date === date && t.status === 'approved')
        .map((t): Interval => {
          const from = t.from ? clockMinutes(t.from) : null;
          const to = t.to ? clockMinutes(t.to, true) : null;
          return from !== null && to !== null ? [from, to] : [0, 1440];
        }),
    );

  // ---- The grid ----
  const columns: ShiftColumnData[] = days.map((date) => ({
    date,
    short: weekdayShort(date),
    label: dayMonth(date),
    long: formatDay(date),
  }));

  const rows: ShiftRowData[] = people.map((member) => {
    const id = member.resourceId;
    return {
      id,
      name: member.profile.displayName,
      title: member.profile.title,
      hours: hoursText(
        weekMinutes(
          dayInfo.map((d) => staffHours({ blocks: d.blocksOf(id), rota: d.rota, open: d.open })),
        ),
      ),
      cells: dayInfo.map((d): ShiftCellData => {
        if (d.closed) return { date: d.date, blocks: [], fixed: 'Đóng cửa' };
        const blocks = d.blocksOf(id).map((b) => ({ text: `${b.start}–${b.end}` }));
        if (d.past) {
          return { date: d.date, blocks, past: true, ...(d.rota ? {} : { openHours: true }) };
        }
        if (!d.rota) return { date: d.date, blocks: [], openHours: true };
        const leave = leaveOn(id, d.date);
        const waiting = requeues.some((r) => r.resourceId === id && r.date === d.date);
        const marked = blocks.map((b) => (waiting ? { ...b, warn: true, count: '!' } : b));
        if (leave && !leave.from) {
          return {
            date: d.date,
            blocks: marked,
            leave: { status: leave.status as 'pending' | 'approved' },
          };
        }
        return {
          date: d.date,
          blocks: marked,
          ...(leave?.from && leave.to ? { partialLeave: `Nghỉ ${leave.from}–${leave.to}` } : {}),
        };
      }),
    };
  });

  // The row "Mở cửa": each window of the day, and the hours inside them nobody is on shift for.
  const footer: ShiftFooterCell[] = dayInfo.map((d) => {
    if (d.closed) return { text: 'Đóng cửa' };
    const text = windowsText(d.windows);
    if (!d.rota || d.past) return { text };
    const gaps = uncoveredOpenHours({
      open: d.open,
      staff: people.map((p) =>
        subtract(
          staffHours({ blocks: d.blocksOf(p.resourceId), rota: d.rota, open: d.open }),
          leaveHours(p.resourceId, d.date),
        ),
      ),
    });
    return {
      text,
      warnings: gaps.map(([a, b]) => `${clockText(a)}–${clockText(b)} không ai trực`),
    };
  });

  // ---- Saving ----
  function makeRequeues(changes: CellChange[]) {
    const made: Requeue[] = [];
    for (const change of changes) {
      // A new decision about the same day replaces the old entry.
      for (const old of requeues) {
        if (old.resourceId === change.resourceId && old.date === change.date) removeRequeue(old.id);
      }
      if (change.appointments.length === 0) continue;
      requeueSequence += 1;
      made.push({
        id: `${fixture.tenant.id}-rq-${requeueSequence}`,
        resourceId: change.resourceId,
        date: change.date,
        reason: change.reason,
        createdAt: now,
        appointmentIds: change.appointments.map((a) => a.id),
        handling: {},
      });
    }
    addRequeues(made);
    return made.reduce((sum, r) => sum + r.appointmentIds.length, 0);
  }

  function savePanel(next: Shift[], changes: CellChange[], dates: string[]) {
    setSelected(null);
    if (draftOn) {
      setDraft({ ...draft, shifts: next, days: [...new Set([...draft.days, ...dates])] });
      return;
    }
    setShifts(next);
    markRota(activeBranch.id, dates);
    const waiting = makeRequeues(changes);
    toast({
      text: `Đã lưu ca.${waiting > 0 ? ` ${waiting} lịch vào danh sách "Cần xếp lại".` : ''}`,
    });
  }

  function saveWeek() {
    if (!draftOn) return;
    const changes: CellChange[] = [];
    for (const date of draft.days) {
      const open = branchOpenIntervals(activeBranch, date);
      for (const id of rowIds) {
        const affected = affectedByShifts({
          appointments,
          shiftsAfter: draft.shifts,
          resourceId: id,
          date,
          open,
          rota: true,
        });
        if (affected.length > 0) {
          changes.push({
            resourceId: id,
            date,
            appointments: affected,
            reason: 'Ca tuần mới',
          });
        }
      }
    }
    setShifts(draft.shifts);
    markRota(activeBranch.id, draft.days);
    setDraft(null);
    const waiting = makeRequeues(changes);
    toast({
      text: `Đã lưu ca tuần ${range}.${waiting > 0 ? ` ${waiting} lịch vào danh sách "Cần xếp lại".` : ''}`,
    });
  }

  // BR-96.14: a day takes the blocks of the same weekday of last week when that day was arranged.
  function copyLastWeek() {
    const previous = days.map((d) => addDays(d, -7));
    const target = dayInfo
      .filter((d) => d.editable && rotaDays.includes(`${activeBranch.id}|${addDays(d.date, -7)}`))
      .map((d) => d.date);
    if (target.length === 0) {
      toast({
        text: `Tuần ${dayMonth(previous[0]!)}–${dayMonth(previous[6]!)} chưa xếp ca nên chưa có gì để chép.`,
      });
      return;
    }
    const kept = shifts.filter((s) => !(rowIds.includes(s.resourceId) && target.includes(s.date)));
    const copied = target.flatMap((date) =>
      rowIds.flatMap((id) =>
        shiftsOf(shifts, id, addDays(date, -7)).map((s): Shift => ({ ...s, date })),
      ),
    );
    setDraft({
      week: weekStart,
      branchId: activeBranch.id,
      shifts: [...kept, ...copied],
      days: target,
    });
    setSelected(null);
    toast({ text: 'Đã chép ca tuần trước. Bấm "Lưu ca tuần" để áp dụng.' });
  }

  const hasEditableDay = dayInfo.some((d) => d.editable);
  const waitingCount = requeues.reduce((sum, r) => sum + r.appointmentIds.length, 0);

  return (
    <div className="sp-shell__content sp-shell__content--wide">
      <div className="sp-page-head items-center">
        <div className="flex flex-wrap items-center gap-(--space-2)">
          <h1 className="sp-page-head__title me-(--space-2)">Xếp ca</h1>
          <Tip label="Tuần trước" enabled={weekStart > viewable.first}>
            <button
              type="button"
              className="sp-icon-btn"
              aria-label="Tuần trước"
              disabled={weekStart <= viewable.first}
              onClick={() => goTo(addDays(weekStart, -7))}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
          </Tip>
          <span className="sp-num text-[15px] leading-[22px] font-semibold">Tuần {range}</span>
          <Tip label="Tuần sau" enabled={weekStart < viewable.last}>
            <button
              type="button"
              className="sp-icon-btn"
              aria-label="Tuần sau"
              disabled={weekStart >= viewable.last}
              onClick={() => goTo(addDays(weekStart, 7))}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </Tip>
        </div>
        <div className="sp-page-head__actions">
          {scope.length > 1 && (
            <div className="w-[200px]">
              <Field id="sh-branch" label="Chi nhánh">
                <select
                  id="sh-branch"
                  value={branch.id}
                  onChange={(e) => pickBranch(e.target.value)}
                >
                  {scope.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          )}
          <Button disabled={!hasEditableDay || rows.length === 0} onClick={copyLastWeek}>
            <Copy size={16} aria-hidden="true" />
            Chép tuần trước
          </Button>
          <Button variant="primary" disabled={!draftOn} onClick={saveWeek}>
            Lưu ca tuần
          </Button>
        </div>
      </div>
      <p className="sp-page-head__sub m-0">
        {branch.name}. Bấm một ô để sửa; một ngày có thể có nhiều khung. Ca có thể bắt đầu trước giờ
        mở cửa để chuẩn bị (BR-54).
      </p>
      {draftOn && (
        <div className="sp-banner rounded-(--radius-md)!" role="status">
          <span className="sp-banner__text">
            Bản nháp chép từ tuần {dayMonth(addDays(weekStart, -7))}–
            {dayMonth(addDays(weekStart, -1))}, chưa lưu. Bấm &quot;Lưu ca tuần&quot; để áp dụng.
          </span>
          <Button size="sm" onClick={() => setDraft(null)}>
            Bỏ bản nháp
          </Button>
        </div>
      )}
      {waitingCount > 0 && (
        <div className="sp-banner sp-banner--warning rounded-(--radius-md)!" role="status">
          <span className="sp-banner__text">
            <strong>{waitingCount} lịch cần xếp lại</strong> sau khi bớt ca.
          </span>
          <Link
            href={appHref('time-off')}
            className="sp-btn sp-btn--primary sp-btn--sm no-underline"
          >
            Xử lý
          </Link>
        </div>
      )}
      {rows.length === 0 ? (
        <p className="m-0 text-[15px] leading-[22px] text-(--ink-muted)">
          Chưa có nhân viên nào nhận khách ở chi nhánh này.{' '}
          <Link href={appHref('settings/staff')}>Mở Nhân sự</Link>
        </p>
      ) : (
        <div className="flex items-start gap-(--space-5)">
          <section className="min-w-0 flex-auto" aria-label="Lưới ca">
            <div className="max-md:hidden">
              <ShiftGrid
                label={`Ca tuần ${range}`}
                columns={columns}
                rows={rows}
                footer={footer}
                selected={selected}
                onSelect={(rowId, date) => setSelected({ rowId, date })}
              />
            </div>
            {/* Phones: the same cells as a list by day, since a grid would scroll sideways. */}
            <div className="flex flex-col gap-(--space-4) md:hidden">
              {columns.map((column, c) => (
                <section key={column.date} aria-labelledby={`sg-${column.date}`}>
                  <h2
                    id={`sg-${column.date}`}
                    className="m-0 mb-1.5 text-[15px] leading-[22px] font-semibold"
                  >
                    {column.long}
                    <span className="sp-num ms-2 text-[13px] font-normal text-(--ink-muted)">
                      {footer[c]?.text}
                    </span>
                  </h2>
                  <ul className="sp-cards">
                    {rows.map((row) => {
                      const cell = row.cells[c]!;
                      const text =
                        cell.fixed ??
                        (cell.leave
                          ? 'Nghỉ phép'
                          : cell.blocks.length
                            ? cell.blocks.map((b) => b.text).join(', ')
                            : cell.openHours
                              ? 'Giờ mở cửa'
                              : 'Nghỉ');
                      return (
                        <li key={row.id}>
                          <button
                            type="button"
                            className="sp-cards__item w-full text-left"
                            disabled={Boolean(cell.fixed) || cell.past === true}
                            onClick={() => setSelected({ rowId: row.id, date: column.date })}
                          >
                            <span className="sp-cards__body">
                              <span className="sp-cards__title">{row.name}</span>
                              <span className="sp-cards__meta sp-num">{text}</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          </section>
          {selected && (
            <ShiftPanel
              key={`${selected.rowId}|${selected.date}`}
              fixture={fixture}
              branch={branch}
              rowIds={rowIds}
              rota={dayInfo.find((d) => d.date === selected.date)?.rota ?? false}
              current={current}
              appointments={appointments}
              resourceId={selected.rowId}
              date={selected.date}
              lastDate={lastDate}
              draftMode={draftOn}
              onClose={() => setSelected(null)}
              onSave={savePanel}
            />
          )}
        </div>
      )}
      <ConfirmDialog
        open={leaving !== null}
        title="Bỏ bản nháp chưa lưu?"
        body="Ca chép từ tuần trước chưa lưu. Rời đi thì bản nháp mất."
        confirmLabel="Bỏ bản nháp"
        tone="danger"
        onClose={() => setLeaving(null)}
        onConfirm={() => {
          const go = leaving;
          setLeaving(null);
          go?.();
        }}
      />
    </div>
  );
}
