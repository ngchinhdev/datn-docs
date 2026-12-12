'use client';

import { ChevronRight, Download } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useScheduleStore } from '@/components/mock/schedule-store';
import { useAppHref } from '@/components/mock/use-app-href';
import { useQueryState } from '@/components/mock/use-query-state';
import { Button } from '@/components/sapio/button';
import { DataTable, type Column } from '@/components/sapio/data-table';
import { ChipMenu, DateRangeChip, MultiChipMenu } from '@/components/sapio/filters';
import { PageHeader } from '@/components/sapio/page-header';
import { useToast } from '@/components/sapio/toast';
import type { AuditEntry } from '@/mock/fixtures';
import { SYSTEM_ACTOR } from '@/mock/audit';
import { initialsOfName } from '@/mock/people-format';
import { addDays, formatDateTime, localDate, MOCK_NOW } from '@/mock/time';
import { SettingsFrame } from '../settings/settings-frame';

const PRESETS = [
  { value: '7', label: '7 ngày', days: 7 },
  { value: '30', label: '30 ngày', days: 30 },
  { value: '365', label: '12 tháng', days: 365 },
];

/** Rows added by one "Xem thêm"; the real list adds 50, the sample data is too short to show the button. */
const PAGE = 5;

const FOOT = 'Chỉ thêm, không sửa, không xóa; giữ 12 tháng (BR-63)';

/** `2026-11-07` as `07/11`. */
const dayMonth = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

/** Nhật ký thao tác (MH-57): who did what to what, newest first; lines are only added (BR-63). */
export function AuditLogScreen({ tenantSlug }: { tenantSlug: string }) {
  const appHref = useAppHref(tenantSlug);
  const toast = useToast();
  const { money } = useScheduleStore();
  const [who, setWho] = useQueryState('who', '');
  const [actionText, setActionText] = useQueryState('action', '');
  const [range, setRange] = useQueryState('range', '7');
  const today = localDate(MOCK_NOW);
  const [from, setFrom] = useQueryState('from', addDays(today, -6));
  const [to, setTo] = useQueryState('to', today);

  const actionValues = actionText === '' ? [] : actionText.split(',');
  const all = useMemo(
    () => [...money.audit].sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id)),
    [money.audit],
  );
  const people = [...new Set(all.map((e) => e.by))].filter((p) => p !== SYSTEM_ACTOR.name);
  const hasSystem = all.some((e) => e.by === SYSTEM_ACTOR.name);
  const actions = [...new Set(all.map((e) => e.action))];

  const preset = PRESETS.find((r) => r.value === range);
  const since = preset ? addDays(today, -(preset.days - 1)) : from;
  const until = preset ? today : to;

  const rows = all.filter((e) => {
    if (who && e.by !== who) return false;
    if (actionValues.length > 0 && !actionValues.includes(e.action)) return false;
    const date = localDate(e.at);
    return date >= since && date <= until;
  });

  // "Xem thêm" counts from the first page again whenever the filters change.
  const signature = [who, actionText, range, from, to].join('|');
  const [shown, setShown] = useState({ signature, count: PAGE });
  const count = shown.signature === signature ? shown.count : PAGE;
  const visible = rows.slice(0, count);
  const rest = rows.length - visible.length;

  const clearFilters = () => {
    setWho('');
    setActionText('');
    setRange('365');
  };

  const columns: Column<AuditEntry>[] = [
    {
      key: 'at',
      width: '13%',
      label: 'Giờ',
      cell: (e) => <span className="sp-num">{formatDateTime(e.at)}</span>,
    },
    {
      key: 'by',
      width: '18%',
      label: 'Người',
      cell: (e) => (
        <div className="sp-table__primary">
          <span className="sp-avatar sp-avatar--sm">
            {e.by === SYSTEM_ACTOR.name ? 'S' : initialsOfName(e.by)}
          </span>
          <span className="min-w-0">
            {e.by}
            <span className="sp-table__secondary">{e.role}</span>
          </span>
        </div>
      ),
    },
    { key: 'action', width: '17%', label: 'Thao tác', cell: (e) => e.action },
    {
      key: 'object',
      width: '17%',
      label: 'Đối tượng',
      cell: (e) => (e.href ? <Link href={appHref(e.href)}>{e.object}</Link> : e.object),
    },
    { key: 'detail', width: '35%', label: 'Chi tiết', cell: (e) => e.detail },
  ];

  const more =
    rest > 0 ? (
      <div className="flex justify-center p-(--space-3)">
        <Button onClick={() => setShown({ signature, count: count + PAGE })}>Xem thêm</Button>
      </div>
    ) : null;

  // Nothing to show with the widest range and no person or action: the log itself is empty.
  const logIsEmpty = range === '365' && who === '' && actionText === '';

  return (
    <SettingsFrame tenantSlug={tenantSlug}>
      <PageHeader
        crumbs={[{ label: 'Cài đặt', href: appHref('settings') }, { label: 'Nhật ký thao tác' }]}
        title="Nhật ký thao tác"
        sub="Thao tác về tiền, quyền, chính sách và dữ liệu khách"
        actions={
          <Button
            variant="ghost"
            disabled={rows.length === 0}
            onClick={() => toast({ text: 'Xuất CSV: chưa có trong mock.' })}
          >
            <Download size={16} aria-hidden="true" />
            Xuất CSV
          </Button>
        }
      />
      <div className="sp-toolbar">
        <ChipMenu
          label="Người"
          value={who}
          allLabel="Tất cả"
          options={[
            ...people.map((p) => ({ value: p, label: p })),
            ...(hasSystem ? [{ value: SYSTEM_ACTOR.name, label: SYSTEM_ACTOR.name }] : []),
          ]}
          onChange={setWho}
        />
        <MultiChipMenu
          label="Thao tác"
          values={actionValues}
          allLabel="Tất cả"
          manyLabel={(n) => `${n} thao tác`}
          options={actions.map((a) => ({ value: a, label: a }))}
          onChange={(values) => setActionText(values.join(','))}
        />
        <DateRangeChip
          label="Khoảng ngày"
          value={preset ? range : 'custom'}
          valueText={preset ? preset.label : `${dayMonth(from)} – ${dayMonth(to)}`}
          presets={PRESETS.map((r) => ({ value: r.value, label: r.label }))}
          customLabel="Chọn ngày"
          from={since}
          to={until}
          max={today}
          onPreset={setRange}
          onCustom={(nextFrom, nextTo) => {
            setFrom(nextFrom);
            setTo(nextTo);
            setRange('custom');
          }}
        />
      </div>
      {rows.length === 0 ? (
        <div className="sp-empty flex flex-col items-start gap-(--space-3)">
          <p className="m-0">
            {logIsEmpty
              ? 'Chưa có thao tác nào được ghi.'
              : 'Không có dòng nào khớp. Thử bỏ bớt bộ lọc.'}
          </p>
          {!logIsEmpty && <Button onClick={clearFilters}>Bỏ lọc</Button>}
        </div>
      ) : (
        <DataTable
          label="Nhật ký thao tác"
          columns={columns}
          rows={visible}
          rowKey={(e) => e.id}
          minWidth={820}
          cards={(e) => (
            <div className="sp-cards__item">
              <span className="sp-cards__body">
                <span className="sp-cards__title">
                  {e.action} · {e.object}
                </span>
                <span className="sp-cards__meta">
                  {formatDateTime(e.at)} · {e.by} ({e.role}) · {e.detail}
                </span>
              </span>
              {e.href && (
                <ChevronRight size={16} aria-hidden="true" className="text-(--ink-muted)" />
              )}
            </div>
          )}
          foot={
            <>
              {more}
              <div className="sp-table-foot">
                <span>{FOOT}</span>
              </div>
            </>
          }
          phoneFoot={
            <>
              {more}
              <p className="sp-table-foot m-0">{FOOT}</p>
            </>
          }
        />
      )}
    </SettingsFrame>
  );
}
