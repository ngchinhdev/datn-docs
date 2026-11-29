'use client';

import { useState } from 'react';
import { Button } from '@/components/sapio/button';
import { ConfirmDialog } from '@/components/sapio/confirm-dialog';
import { Field } from '@/components/sapio/form';
import { SidePanel } from '@/components/sapio/side-panel';
import type { Service, Staff } from '@/mock/fixtures';
import {
  LEVEL_LIMIT,
  levelDeleteBlock,
  levelNameProblem,
  levelUse,
  PROFILE_LIMITS,
} from '@/mock/staff-settings';

const clean = (name: string) => name.trim().replace(/\s+/g, ' ');

/**
 * "Cấp nhân viên": add at the end, rename, delete the last (BR-95.15 to BR-95.17). The order of the
 * levels cannot change: the number of a level is its order, and surcharges follow the number.
 */
export function StaffLevelsPanel({
  levels,
  everyone,
  services,
  goneAtLast,
  onChange,
  onClose,
}: {
  levels: string[];
  /** The profiles of members at work. */
  everyone: Staff[];
  services: Service[];
  /** Profiles of members put out that stand at the last level: they go to level 1 (BR-95.17). */
  goneAtLast: number;
  onChange: (levels: string[], toast: string) => void;
  onClose: () => void;
}) {
  const [adding, setAdding] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ index: number; value: string } | null>(null);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const full = levels.length >= LEVEL_LIMIT;
  const last = levels.length;
  const lastUse = levelUse(everyone, services, last);
  const lastBlock = levelDeleteBlock(levels, lastUse);

  function add() {
    const problem = levelNameProblem(levels, adding);
    if (problem) return setAddError(problem);
    const name = clean(adding);
    onChange([...levels, name], `Đã thêm cấp ${name}.`);
    setAdding('');
    setAddError(null);
  }

  function rename() {
    if (!renaming) return;
    const current = levels[renaming.index]!;
    const problem = levelNameProblem(levels, renaming.value, current);
    if (problem) return setRenameError(problem);
    const name = clean(renaming.value);
    onChange(
      levels.map((l, i) => (i === renaming.index ? name : l)),
      `Đã đổi tên thành ${name}.`,
    );
    setRenaming(null);
    setRenameError(null);
  }

  return (
    <SidePanel
      title="Cấp nhân viên"
      onClose={onClose}
      footer={<Button onClick={onClose}>Đóng</Button>}
    >
      <ul className="m-0 flex list-none flex-col gap-(--space-3) p-0">
        {levels.map((name, i) => {
          const people = everyone.filter((s) => s.level === i + 1).length;
          const isLast = i === levels.length - 1;
          return (
            <li key={name} className="flex flex-col gap-1">
              {renaming?.index === i ? (
                <div className="flex flex-col gap-2">
                  <Field id={`lv-${i}`} label={`Tên cấp ${i + 1}`} error={renameError ?? undefined}>
                    <input
                      id={`lv-${i}`}
                      maxLength={PROFILE_LIMITS.levelName}
                      value={renaming.value}
                      onChange={(e) => {
                        setRenaming({ index: i, value: e.target.value });
                        setRenameError(null);
                      }}
                    />
                  </Field>
                  <span className="flex gap-2">
                    <Button size="sm" variant="primary" onClick={rename}>
                      Lưu
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        setRenaming(null);
                        setRenameError(null);
                      }}
                    >
                      Hủy
                    </Button>
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <span className="min-w-0 flex-auto">
                    <strong className="block truncate">
                      Cấp {i + 1} · {name}
                    </strong>
                    <span className="sp-table__secondary">{people} người</span>
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Đổi tên cấp ${i + 1}`}
                    onClick={() => {
                      setRenaming({ index: i, value: name });
                      setRenameError(null);
                    }}
                  >
                    Đổi tên
                  </Button>
                  {isLast && (
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label={`Xóa cấp ${i + 1}`}
                      disabled={lastBlock !== null}
                      onClick={() => setDeleting(true)}
                    >
                      Xóa
                    </Button>
                  )}
                </div>
              )}
              {isLast && lastBlock && renaming?.index !== i && (
                <span className="sp-table__secondary">{lastBlock}</span>
              )}
            </li>
          );
        })}
      </ul>
      <Field
        id="lv-new"
        label="Thêm cấp"
        error={addError ?? undefined}
        help={full ? `Tối đa ${LEVEL_LIMIT} cấp.` : undefined}
      >
        <input
          id="lv-new"
          maxLength={PROFILE_LIMITS.levelName}
          placeholder="Ví dụ: Thợ chính"
          autoComplete="off"
          disabled={full}
          value={adding}
          aria-invalid={addError ? true : undefined}
          onChange={(e) => {
            setAdding(e.target.value);
            setAddError(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              add();
            }
          }}
        />
      </Field>
      <Button variant="primary" disabled={full} onClick={add}>
        Thêm cấp
      </Button>
      <p className="sp-panel__note m-0">
        Cấp 1 là cấp thấp nhất: khách chọn &ldquo;Bất kỳ ai&rdquo; trả giá của cấp thấp nhất làm
        được dịch vụ (BR-56). Phụ thu theo cấp đặt ở từng dịch vụ.
      </p>
      {deleting && (
        <ConfirmDialog
          open
          title={`Xóa cấp ${levels[last - 1]}?`}
          body={
            goneAtLast > 0
              ? `Hồ sơ của ${goneAtLast} người đã gỡ ở cấp này chuyển về Cấp 1.`
              : undefined
          }
          confirmLabel="Xóa"
          backLabel="Quay lại"
          tone="danger"
          onClose={() => setDeleting(false)}
          onConfirm={() => {
            onChange(levels.slice(0, -1), `Đã xóa cấp ${levels[last - 1]}.`);
            setDeleting(false);
          }}
        />
      )}
    </SidePanel>
  );
}
