'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Button } from '@/components/sapio/button';
import { StaticQr } from '@/components/sapio/static-qr';
import { formatVnd } from '@/mock/format';

/**
 * The QR of a transfer (MH-29): waits for the bank to report; the mock has a button for it. The code does not expire and
 * closing the box does not cancel it; "Đổi phương thức" asks first, because it drops the code and what was not recorded.
 */
export function TransferQrDialog({
  open,
  amountVnd,
  code,
  receiver,
  held,
  onSimulate,
  onChangeMethod,
  onClose,
  onWaitInList,
}: {
  open: boolean;
  amountVnd: bigint;
  /** `TF-0188`. */
  code: string;
  receiver: string;
  /** What was taken by cash or card in the same collection, "Tiền mặt 100.000 ₫"; empty when the transfer is alone. */
  held: string;
  /** Mock only: the money arrives. */
  onSimulate: () => void;
  onChangeMethod: () => void;
  /** The box is closed and the code stays valid. */
  onClose: () => void;
  onWaitInList: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
    if (!open) setAsking(false);
  }, [open]);

  const content = code.replace('-', '');
  return (
    <dialog
      ref={ref}
      className="sp-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (asking) setAsking(false);
        else onClose();
      }}
    >
      {asking ? (
        <>
          <h2 id={titleId} className="sp-dialog__title">
            Đổi phương thức thu?
          </h2>
          <p className="m-0 text-sm leading-5">
            Mã chuyển khoản {content} sẽ bị hủy cùng các khoản chưa ghi sổ. Nếu khách vẫn chuyển,
            tiền về sẽ được hoàn đủ.
          </p>
          <div className="sp-dialog__actions">
            <Button onClick={() => setAsking(false)}>Đóng</Button>
            <Button
              variant="primary"
              onClick={() => {
                setAsking(false);
                onChangeMethod();
              }}
            >
              Hủy lần thu
            </Button>
          </div>
        </>
      ) : (
        <>
          <h2 id={titleId} className="sp-dialog__title">
            Chuyển khoản {formatVnd(amountVnd)}
          </h2>
          <div className="flex items-center gap-(--space-4)">
            <StaticQr
              value={`${content}|${amountVnd}`}
              label={`Mã QR chuyển ${formatVnd(amountVnd)}`}
            />
            <dl className="sp-kv m-0">
              <dt>Nội dung</dt>
              <dd className="sp-num">{content}</dd>
              <dt>Người nhận</dt>
              <dd>{receiver}</dd>
            </dl>
          </div>
          <p
            role="status"
            className="sp-num m-0 flex items-center gap-2 text-sm leading-5 font-medium"
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-(--brand)" />
            Đang chờ ngân hàng báo. Tiền về thì tự đóng và ghi hóa đơn.
          </p>
          <p className="m-0 text-[13px] leading-[18px] text-(--ink-muted)">
            Đóng hộp này không hủy mã: tiền về sau vẫn được ghi đúng hóa đơn này, một lần. Mã không
            hết hạn.
          </p>
          {held !== '' && (
            <p className="sp-num m-0 text-[13px] leading-[18px] text-(--ink-muted)">
              {held} đã nhận thì giữ lại, chưa ghi sổ cho tới khi chuyển khoản về.
            </p>
          )}
          <div className="sp-dialog__actions">
            <Button onClick={() => setAsking(true)}>Đổi phương thức</Button>
            <Button onClick={onWaitInList}>Đóng, chờ ở danh sách</Button>
            <Button variant="primary" onClick={onSimulate}>
              Giả lập: tiền về
            </Button>
          </div>
        </>
      )}
    </dialog>
  );
}
