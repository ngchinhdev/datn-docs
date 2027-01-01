'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/sapio/button';
import { ConfirmDialog } from '@/components/sapio/confirm-dialog';
import type { CustomerPackage } from '@/mock/fixtures';
import { formatVnd } from '@/mock/format';
import {
  packageBlock,
  packageExtendedExpiry,
  packageRefundPreview,
  type PackageBlock,
} from '@/mock/money';
import { PACKAGE_EXTEND_DAYS, PACKAGE_REASON_MAX } from '@/mock/money-ops';

/** The words of why a package cannot be chosen for a line (screens/packages.md, "MH-29: dùng buổi gói" #2). */
const BLOCK_TEXT = (pack: CustomerPackage, block: PackageBlock): string =>
  block === 'expired'
    ? `Đã hết hạn ${pack.expiresAt}.`
    : block === 'used_up'
      ? 'Hết buổi.'
      : 'Đã dùng hết buổi còn lại cho các dòng khác.';

/** A modal box that holds what the page puts in it: Esc and a press outside shut it. */
function Box({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      opener?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="sp-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const outside =
          e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
        if (e.target === e.currentTarget && outside) onClose();
      }}
    >
      <h2 id={titleId} className="sp-dialog__title">
        {title}
      </h2>
      {children}
    </dialog>
  );
}

/** "Dùng buổi gói": the packages of the customer for the service of the line; one that cannot be used is shut and says why. */
export function PackagePicker({
  service,
  options,
  now,
  claimedBy,
  onPick,
  onClose,
}: {
  service: string;
  options: readonly CustomerPackage[];
  now: string;
  /** How many other lines of the invoice chose a package. */
  claimedBy: (packageId: string) => number;
  onPick: (pack: CustomerPackage) => void;
  onClose: () => void;
}) {
  return (
    <Box title="Dùng buổi gói" onClose={onClose}>
      <ul
        role="listbox"
        aria-label={`Gói của khách cho ${service}`}
        className="m-0 flex list-none flex-col gap-2 p-0"
      >
        {options.map((pack) => {
          const block = packageBlock(pack, now, claimedBy(pack.id));
          return (
            <li
              key={pack.id}
              role="option"
              aria-selected={false}
              aria-disabled={block !== null}
              tabIndex={0}
              className={`flex items-start gap-3 rounded-(--radius-md) bg-(--surface-raised) px-3.5 py-3 shadow-[0_0_0_1px_var(--line)] ${block === null ? 'cursor-pointer hover:bg-(--fill-tonal)' : 'cursor-default opacity-70'}`}
              onClick={() => block === null && onPick(pack)}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && block === null) {
                  e.preventDefault();
                  onPick(pack);
                }
              }}
            >
              <span className="min-w-0 flex-auto">
                <span className="block text-[15px] leading-[22px] font-medium">{pack.name}</span>
                <span className="sp-table__secondary sp-num">
                  Còn {pack.remainingSessions} buổi · hạn {pack.expiresAt}
                  {block !== null && (
                    <>
                      <br />
                      {BLOCK_TEXT(pack, block)}
                    </>
                  )}
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <div className="sp-dialog__actions">
        <Button onClick={onClose}>Đóng</Button>
      </div>
    </Box>
  );
}

/** "Gia hạn {gói}": the days, the new last day and the reason (screens/packages.md, "Gia hạn"). */
export function ExtendDialog({
  pack,
  now,
  onSubmit,
  onClose,
}: {
  pack: CustomerPackage;
  now: string;
  onSubmit: (days: number, reason: string) => void;
  onClose: () => void;
}) {
  const id = useId();
  const [chip, setChip] = useState<number | null>(null);
  const [other, setOther] = useState('');
  const [reason, setReason] = useState('');
  const typed = other === '' ? null : Number(other);
  const days = chip ?? typed;
  const inRange =
    days !== null &&
    Number.isInteger(days) &&
    days >= PACKAGE_EXTEND_DAYS.min &&
    days <= PACKAGE_EXTEND_DAYS.max;
  const text = reason.trim();
  const ready = inRange && text !== '' && text.length <= PACKAGE_REASON_MAX;
  const expired = packageBlock(pack, now, 0) === 'expired';
  return (
    <Box title={`Gia hạn ${pack.name}`} onClose={onClose}>
      <p className="sp-dialog__body m-0">
        {expired ? `Đã hết hạn ${pack.expiresAt}.` : `Hạn hiện tại ${pack.expiresAt}.`}
      </p>
      <div className="flex flex-col gap-2">
        <span className="sp-field__label" id={`${id}-days`}>
          Số ngày gia hạn
        </span>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby={`${id}-days`}>
          {[7, 14, 30].map((n) => (
            <button
              key={n}
              type="button"
              className="sp-chip"
              aria-pressed={chip === n}
              onClick={() => {
                setChip(n);
                setOther('');
              }}
            >
              {n} ngày
            </button>
          ))}
        </div>
        <div className="sp-field sp-field--sm w-44 max-w-full">
          <label className="sp-field__label" htmlFor={`${id}-other`}>
            Số khác
          </label>
          <div className="sp-field__control">
            <input
              id={`${id}-other`}
              inputMode="numeric"
              autoComplete="off"
              value={other}
              aria-invalid={typed !== null && !inRange}
              onChange={(e) => {
                setChip(null);
                setOther(e.target.value.replace(/\D/g, ''));
              }}
            />
            <span className="sp-field__suffix">ngày</span>
          </div>
          <span className="sp-field__help" id={`${id}-other-help`}>
            {typed !== null && !inRange
              ? 'Giá trị ngoài khoảng cho phép.'
              : `Từ ${PACKAGE_EXTEND_DAYS.min} đến ${PACKAGE_EXTEND_DAYS.max} ngày`}
          </span>
        </div>
      </div>
      <p role="status" className="sp-fit m-0">
        {inRange && days !== null
          ? `Hạn mới ${packageExtendedExpiry(pack.expiresAt, now, days)}.`
          : ''}
      </p>
      <div className="sp-field sp-field--sm">
        <div className="flex items-baseline justify-between gap-2">
          <label className="sp-field__label" htmlFor={`${id}-reason`}>
            Lý do
          </label>
          <span aria-hidden="true" className="sp-num text-[13px] text-(--ink-muted)">
            {text.length}/{PACKAGE_REASON_MAX}
          </span>
        </div>
        <div className="sp-field__control sp-field__control--area">
          <textarea
            id={`${id}-reason`}
            rows={3}
            maxLength={PACKAGE_REASON_MAX}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </div>
      </div>
      <div className="sp-dialog__actions">
        <Button onClick={onClose}>Đóng</Button>
        <Button
          variant="primary"
          disabled={!ready}
          onClick={() => days !== null && onSubmit(days, text)}
        >
          Gia hạn
        </Button>
      </div>
    </Box>
  );
}

/** "Hoàn {gói}": the numbers of the preview, the reason, and the box that asks again (D-14 level 1). */
export function RefundDialog({
  pack,
  customerName,
  feeVnd,
  onSubmit,
  onClose,
}: {
  pack: CustomerPackage;
  customerName: string;
  feeVnd: bigint;
  onSubmit: (reason: string) => void;
  onClose: () => void;
}) {
  const id = useId();
  const [reason, setReason] = useState('');
  const [asking, setAsking] = useState(false);
  const fee = pack.cancelFeeVnd ?? feeVnd;
  const preview = packageRefundPreview(pack, fee);
  const unit = pack.unitPriceVnd ?? 0n;
  const text = reason.trim();
  const ready = text !== '' && text.length <= PACKAGE_REASON_MAX;
  return (
    <>
      <Box title={`Hoàn ${pack.name}`} onClose={onClose}>
        <p className="sp-dialog__body m-0">
          Đã dùng {pack.usedSessions}/{pack.totalSessions} buổi.
        </p>
        <dl className="sp-kv">
          <dt>Giá gói</dt>
          <dd className="sp-num">{formatVnd(pack.priceVnd ?? 0n)}</dd>
          <dt>
            Trừ {preview.usedSessions} buổi đã dùng (giá lẻ {formatVnd(unit)} mỗi buổi)
          </dt>
          <dd className="sp-num">−{formatVnd(unit * BigInt(preview.usedSessions))}</dd>
          <dt>Trừ phí hủy</dt>
          <dd className="sp-num">−{formatVnd(fee)}</dd>
          <dt className="border-t border-(--line) pt-2 font-semibold text-(--ink)">Hoàn</dt>
          <dd className="sp-num border-t border-(--line) pt-2 text-[17px] font-bold">
            {formatVnd(preview.amountVnd)}
          </dd>
          <dt>Cơ sở giữ</dt>
          <dd className="sp-num">{formatVnd(preview.forfeitedVnd)}</dd>
        </dl>
        {preview.amountVnd === 0n && (
          <p className="sp-panel__note">Không hoàn tiền; cơ sở giữ phần còn lại.</p>
        )}
        <div className="sp-field sp-field--sm">
          <div className="flex items-baseline justify-between gap-2">
            <label className="sp-field__label" htmlFor={`${id}-reason`}>
              Lý do
            </label>
            <span aria-hidden="true" className="sp-num text-[13px] text-(--ink-muted)">
              {text.length}/{PACKAGE_REASON_MAX}
            </span>
          </div>
          <div className="sp-field__control sp-field__control--area">
            <textarea
              id={`${id}-reason`}
              rows={3}
              maxLength={PACKAGE_REASON_MAX}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>
        <div className="sp-dialog__actions">
          <Button onClick={onClose}>Đóng</Button>
          <Button variant="primary" disabled={!ready} onClick={() => setAsking(true)}>
            Tiếp tục
          </Button>
        </div>
      </Box>
      <ConfirmDialog
        open={asking}
        tone="danger"
        title={`Hoàn ${formatVnd(preview.amountVnd)} cho ${customerName}?`}
        body={`Cơ sở giữ ${formatVnd(preview.forfeitedVnd)}. Lý do: ${text}. Hệ thống ghi số tiền đã hoàn; bạn đưa tiền cho khách ngoài hệ thống. Không hoàn tác được.`}
        confirmLabel={`Hoàn ${formatVnd(preview.amountVnd)}`}
        backLabel="Quay lại"
        onClose={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false);
          onSubmit(text);
        }}
      />
    </>
  );
}
