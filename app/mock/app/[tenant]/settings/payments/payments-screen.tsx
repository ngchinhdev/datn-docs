'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { useScheduleStore } from '@/components/mock/schedule-store';
import { useSubscription } from '@/components/mock/subscription-store';
import { useAppHref } from '@/components/mock/use-app-href';
import { useDesk } from '@/components/mock/use-desk';
import { Button } from '@/components/sapio/button';
import { ConfirmDialog } from '@/components/sapio/confirm-dialog';
import { CheckRow, Field, Form, SaveBar } from '@/components/sapio/form';
import { PageHeader } from '@/components/sapio/page-header';
import { useToast } from '@/components/sapio/toast';
import { useUnsavedGuard } from '@/components/sapio/use-unsaved-guard';
import { formatVnd } from '@/mock/format';
import { parseVnd } from '@/mock/money';
import { keyTailFor } from '@/mock/shop';
import { formatDateTime } from '@/mock/time';

type Method = 'transfer' | 'card' | 'wallet';
const number = new Intl.NumberFormat('vi-VN');
/** Thanh toán (MH-52): the gateway, what the desk accepts, the fee for giving a package back. */
export function PaymentsScreen({ tenantSlug }: { tenantSlug: string }) {
  const router = useRouter();
  const appHref = useAppHref(tenantSlug);
  const toast = useToast();
  const { ctx, fixture } = useDesk(tenantSlug);
  const { can } = useSubscription();
  const store = useScheduleStore();
  const { config, saveSettings } = store;
  const walletPlan = can('packages_wallet');

  const initial = () => ({
    methods: { ...config.counterMethods },
    fee: number.format(config.packageCancelFee),
  });
  const [form, setForm] = useState(initial);
  const [submitted, setSubmitted] = useState(false);
  const [leaveHref, setLeaveHref] = useState<string | null>(null);
  const [rotating, setRotating] = useState(false);

  const fee = parseVnd(form.fee);
  const feeError = fee === null ? 'Nhập phí hủy bằng số.' : null;
  const invalid = feeError !== null;

  const methodLabel: Record<Method, string> = {
    transfer: 'Chuyển khoản QR',
    card: 'Thẻ',
    wallet: 'Ví của khách',
  };
  const changes = [
    ...(['transfer', 'card', 'wallet'] as Method[])
      .filter((m) => form.methods[m] !== config.counterMethods[m])
      .map((m) => ({
        short: methodLabel[m].toLowerCase(),
        object: `Nhận tại quầy: ${methodLabel[m]}`,
        detail: `${config.counterMethods[m] ? 'bật' : 'tắt'} → ${form.methods[m] ? 'bật' : 'tắt'}`,
      })),
    ...(fee !== null && fee !== config.packageCancelFee
      ? [
          {
            short: 'phí hủy gói',
            object: 'Phí hủy gói',
            detail: `${formatVnd(config.packageCancelFee)} → ${formatVnd(fee)}`,
          },
        ]
      : []),
  ];
  useUnsavedGuard(changes.length > 0, setLeaveHref);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitted(true);
    if (invalid || fee === null) return;
    const now = ctx();
    saveSettings(
      {
        config: { counterMethods: form.methods, packageCancelFee: fee },
      },
      {
        at: now.now,
        actor: { name: now.actor, role: now.role },
        entries: changes.map((c) => ({
          action: 'Sửa thanh toán',
          object: c.object,
          href: 'settings/payments',
          detail: c.detail,
        })),
      },
    );
    setSubmitted(false);
    toast({ text: 'Đã lưu. Màn Thu tiền dùng các giá trị này ngay.' });
  }

  function discard() {
    setForm(initial());
    setSubmitted(false);
  }

  function newKey() {
    const now = ctx();
    const version = config.gateway.keyVersion + 1;
    saveSettings(
      {
        config: {
          gateway: { ...config.gateway, keyVersion: version, keyTail: keyTailFor(version) },
        },
      },
      {
        at: now.now,
        actor: { name: now.actor, role: now.role },
        entries: [
          {
            action: 'Đổi khóa cổng thanh toán',
            object: 'Sapio Pay (giả lập)',
            href: 'settings/payments',
            detail: `Khóa bí mật ${config.gateway.keyTail} → ${keyTailFor(version)}; khóa cũ hết hiệu lực`,
          },
        ],
      },
    );
    setRotating(false);
    toast({ text: 'Đã tạo khóa mới. Khóa cũ hết hiệu lực ngay.' });
  }

  function sendTest() {
    const events = config.gateway.events;
    saveSettings({
      config: {
        gateway: {
          ...config.gateway,
          events: [
            ...events,
            {
              id: `gw-${events.length + 1}`,
              at: ctx().now,
              text: 'Thông báo thử, đúng chữ ký',
              ok: true,
            },
          ],
        },
      },
    });
    toast({ text: 'Đã gửi thử một thông báo; cổng ghi nhận, đúng chữ ký.' });
  }

  const last = config.gateway.events.at(-1);
  const history = [...config.gateway.events].reverse().slice(0, 5);
  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Cài đặt', href: appHref('settings') }, { label: 'Thanh toán' }]}
        title="Thanh toán"
      />
      <Form onSubmit={onSubmit} className="gap-5">
        <section className="sp-panel" aria-labelledby="pm-1">
          <h2 className="sp-panel__title" id="pm-1">
            Cổng thanh toán online
          </h2>
          <div className="flex flex-col gap-[10px]">
            <div className="flex items-center gap-2">
              <span className="sp-badge sp-badge--confirmed">Đang chạy</span>
              <span className="text-sm leading-5">Cổng giả lập Sapio Pay · ký HMAC-SHA256</span>
            </div>
            <div className="flex flex-wrap items-end gap-3">
              <div className="w-[260px]">
                <Field id="pg-k" label="Khóa bí mật" help="Chỉ hiện 4 ký tự cuối.">
                  <input id="pg-k" readOnly value={`••••••••••••${config.gateway.keyTail}`} />
                </Field>
              </div>
              <Button size="sm" onClick={() => setRotating(true)}>
                Tạo khóa mới
              </Button>
              <Button size="sm" variant="ghost" onClick={sendTest}>
                Gửi thử một thông báo
              </Button>
            </div>
            <p className="m-0 text-[13px] leading-[18px] text-(--ink-muted)">
              {last
                ? `Lần báo gần nhất: ${formatDateTime(last.at)}, ${last.text}. `
                : 'Cổng chưa báo lần nào. '}
              payOS không có môi trường thử nên đồ án dùng cổng giả lập (D-09).
            </p>
            {history.length > 0 && (
              <div
                className="sp-table-wrap"
                tabIndex={0}
                role="region"
                aria-label="Lịch sử cổng, cuộn được"
              >
                <table className="sp-table">
                  <caption className="sp-sr-only">Lịch sử cổng thanh toán</caption>
                  <thead>
                    <tr>
                      <th scope="col">Giờ</th>
                      <th scope="col">Nội dung</th>
                      <th scope="col">Kết quả</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((ev) => (
                      <tr key={ev.id}>
                        <td>
                          <span className="sp-num">{formatDateTime(ev.at)}</span>
                        </td>
                        <td>{ev.text}</td>
                        <td>
                          <span className={`sp-badge sp-badge--${ev.ok ? 'completed' : 'no-show'}`}>
                            {ev.ok ? 'Đúng chữ ký' : 'Sai chữ ký'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        <section className="sp-panel" aria-labelledby="pm-2">
          <h2 className="sp-panel__title" id="pm-2">
            Nhận tại quầy
          </h2>
          <div className="flex flex-col gap-[10px]">
            <label className="sp-check">
              <input type="checkbox" checked disabled />
              <span>
                Tiền mặt<span className="sp-check__hint">Luôn bật.</span>
              </span>
            </label>
            <CheckRow
              label="Chuyển khoản QR"
              hint="Tự ghi khi cổng báo (BR-21)."
              checked={form.methods.transfer}
              onChange={(v) => setForm((f) => ({ ...f, methods: { ...f.methods, transfer: v } }))}
            />
            <CheckRow
              label="Thẻ"
              hint="Lễ tân ghi tay sau khi quẹt máy POS."
              checked={form.methods.card}
              onChange={(v) => setForm((f) => ({ ...f, methods: { ...f.methods, card: v } }))}
            />
            <label className="sp-check">
              <input
                type="checkbox"
                checked={walletPlan && form.methods.wallet}
                disabled={!walletPlan}
                onChange={(e) =>
                  setForm((f) => ({ ...f, methods: { ...f.methods, wallet: e.target.checked } }))
                }
              />
              <span>
                Ví của khách<span className="sp-check__hint">Cần gói Chuyên nghiệp.</span>
              </span>
            </label>
          </div>
        </section>

        <section className="sp-panel" aria-labelledby="pm-4">
          <h2 className="sp-panel__title" id="pm-4">
            Gói liệu trình
          </h2>
          <div className="w-[180px]">
            <Field
              id="pm-f"
              label="Phí hủy gói"
              suffix="₫"
              help="Trừ khi hoàn gói (BR-27)."
              error={submitted ? feeError : undefined}
            >
              <input
                id="pm-f"
                inputMode="numeric"
                value={form.fee}
                onChange={(e) =>
                  setForm((f) => ({ ...f, fee: e.target.value.replace(/[^\d.]/g, '') }))
                }
              />
            </Field>
          </div>
        </section>

        <SaveBar
          count={changes.length}
          summary={
            <>
              Chưa lưu: {changes.length === 1 ? '1 thay đổi' : `${changes.length} thay đổi`} (
              {changes.map((c) => c.short).join(', ')})
            </>
          }
          onDiscard={discard}
        />
      </Form>

      <ConfirmDialog
        open={rotating}
        title="Tạo khóa bí mật mới?"
        body="Khóa cũ hết hiệu lực ngay. Cổng thật phải được cập nhật khóa mới; ở mock thì không cần làm gì thêm. Việc này được ghi vào nhật ký."
        confirmLabel="Tạo khóa mới"
        tone="danger"
        onClose={() => setRotating(false)}
        onConfirm={newKey}
      />
      <ConfirmDialog
        open={leaveHref !== null}
        title="Rời trang này?"
        body={`Còn ${changes.length} thay đổi chưa lưu. Rời đi thì ${
          changes.length === 1 ? 'thay đổi đó' : 'các thay đổi đó'
        } mất.`}
        confirmLabel="Rời trang"
        tone="danger"
        onClose={() => setLeaveHref(null)}
        onConfirm={() => {
          const href = leaveHref;
          setLeaveHref(null);
          if (href) router.push(href);
        }}
      />
      <span className="sp-sr-only">{fixture.tenant.name}</span>
    </>
  );
}
