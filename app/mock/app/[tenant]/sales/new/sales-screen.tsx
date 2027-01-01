'use client';

import { Lock } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useScheduleStore } from '@/components/mock/schedule-store';
import { useAppHref } from '@/components/mock/use-app-href';
import { useDesk } from '@/components/mock/use-desk';
import { useQueryState } from '@/components/mock/use-query-state';
import { ExtendDialog, RefundDialog } from '@/components/mock/package-dialogs';
import { useSubscription } from '@/components/mock/subscription-store';
import { Button } from '@/components/sapio/button';
import { ConfirmDialog } from '@/components/sapio/confirm-dialog';
import { Field } from '@/components/sapio/form';
import { PageHeader } from '@/components/sapio/page-header';
import { useToast } from '@/components/sapio/toast';
import { cn } from '@/lib/utils';
import type { Customer, CustomerPackage, PackageProduct } from '@/mock/fixtures';
import { matchesPerson } from '@/mock/customers';
import { formatPhone, formatVnd } from '@/mock/format';
import {
  packageExpiry,
  packageExtendedExpiry,
  packageRefundPreview,
  parseVnd,
  sessionRevenue,
  topupBonus,
  walletBalance,
} from '@/mock/money';
import { extendPackage, refundPackage, sellPackage, topupWallet } from '@/mock/money-ops';
import { formatFullDate, localDate } from '@/mock/time';

const CHIPS = [200_000n, 500_000n, 1_000_000n, 2_000_000n];
const number = new Intl.NumberFormat('vi-VN');

type Kind = 'package' | 'wallet';

/**
 * Bán gói và nạp ví (MH-30): `type=package` sells a package, anything else tops up a wallet. Both are collected here and are no
 * invoice (BR-105.4, BR-106.5). The customer stays when the kind changes; what was chosen for the other kind does not.
 */
export function SalesScreen({ tenantSlug }: { tenantSlug: string }) {
  const { role } = useDesk(tenantSlug);
  const [type] = useQueryState('type', 'wallet');
  const kind: Kind = type === 'package' ? 'package' : 'wallet';

  if (role === 'technician') {
    return (
      <div className="sp-shell__content">
        <p className="sp-empty m-0">
          {kind === 'package'
            ? 'Bán gói do lễ tân, quản lý và chủ cơ sở làm.'
            : 'Nạp ví do lễ tân, quản lý và chủ cơ sở làm.'}
        </p>
      </div>
    );
  }
  return kind === 'package' ? (
    <SellPackage tenantSlug={tenantSlug} />
  ) : (
    <TopupWallet tenantSlug={tenantSlug} />
  );
}

/** "Loại bán": the row above the customer. */
function KindSwitch({ kind }: { kind: Kind }) {
  const [, setType] = useQueryState('type', 'wallet');
  return (
    <div className="sp-segmented self-start" role="group" aria-label="Loại bán">
      {(['package', 'wallet'] as const).map((each) => (
        <button
          key={each}
          type="button"
          className="sp-segmented__item"
          aria-pressed={kind === each}
          onClick={() => each !== kind && setType(each)}
        >
          {each === 'package' ? 'Bán gói' : 'Nạp ví'}
        </button>
      ))}
    </div>
  );
}

/** The search of "Khách": a customer with a profile, chosen by name or number. */
function CustomerBox({
  customers,
  customer,
  onPick,
}: {
  customers: readonly Customer[];
  customer: Customer | undefined;
  onPick: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const hits = useMemo(
    () =>
      query.trim() === ''
        ? []
        : customers.filter((c) => matchesPerson(c.name, c.phone, query)).slice(0, 6),
    [customers, query],
  );
  return (
    <div className="relative min-w-[260px]">
      <Field
        id="s-c"
        label="Khách"
        help={customer ? undefined : 'Tìm theo số điện thoại hoặc tên. Chọn khách đã có hồ sơ.'}
      >
        <input
          id="s-c"
          type="search"
          autoComplete="off"
          value={customer ? `${customer.name} · ${formatPhone(customer.phone)}` : query}
          onFocus={() => {
            if (customer) {
              onPick('');
              setQuery('');
            }
          }}
          onChange={(e) => setQuery(e.target.value)}
        />
      </Field>
      {hits.length > 0 && !customer && (
        <ul
          aria-label="Khách tìm thấy"
          className="sp-panel absolute right-0 left-0 z-10 m-0 mt-1 list-none gap-0 p-1"
        >
          {hits.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-(--surface-hover)"
                onClick={() => {
                  onPick(c.id);
                  setQuery('');
                }}
              >
                <span className="font-medium">{c.name}</span>
                <span className="sp-num text-(--ink-muted)">{formatPhone(c.phone)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Nạp ví: pick a customer and an amount; the top-up is collected here, it is not an invoice (BR-105.4). */
function TopupWallet({ tenantSlug }: { tenantSlug: string }) {
  const { world, apply, ctx, role } = useDesk(tenantSlug);
  // The rule that the owner saves in Chính sách (MH-49), "Ví và tiền tặng"; off, a top-up earns nothing.
  const { topupBonusTiers, config } = useScheduleStore();
  const tiers = config.walletBonusOn === false ? [] : topupBonusTiers;
  const appHref = useAppHref(tenantSlug);
  const toast = useToast();
  const [customerId, setCustomerId] = useQueryState('customer', '');
  const [amountText, setAmountText] = useState('1.000.000');

  const customer = world.customers.find((c) => c.id === customerId);
  const amount = parseVnd(amountText);
  const bonus = amount ? topupBonus(amount, tiers) : 0n;
  const balance = customer
    ? walletBalance(world.money.walletEntries, customer.id)
    : { realVnd: 0n, bonusVnd: 0n, balanceVnd: 0n };
  const tier = tiers[0];
  const canSubmit = Boolean(customer) && Boolean(amount && amount > 0n);
  const total = amount ?? 0n;

  function submit() {
    if (!customer || !amount || amount <= 0n || role === 'technician') return;
    apply((w) =>
      topupWallet(w, { customerId: customer.id, amountVnd: amount, bonusVnd: bonus }, ctx()),
    );
    setAmountText('');
    toast({ text: `Đã nạp ${formatVnd(amount)} vào ví của ${customer.name}.` });
  }

  return (
    <>
      <PageHeader title="Nạp ví" />
      <div className="sp-detail">
        <div className="sp-detail__main flex min-w-0 flex-[1_1_560px] flex-col gap-5">
          <KindSwitch kind="wallet" />
          <CustomerBox customers={world.customers} customer={customer} onPick={setCustomerId} />

          <section className="sp-panel" aria-labelledby="s-amt-p">
            <h2 className="sp-panel__title" id="s-amt-p">
              Số tiền nạp
            </h2>
            <div className="flex flex-wrap gap-2">
              {CHIPS.map((c) => (
                <button
                  key={String(c)}
                  type="button"
                  className="sp-chip"
                  aria-pressed={amount === c}
                  onClick={() => setAmountText(number.format(c))}
                >
                  {formatVnd(c)}
                </button>
              ))}
            </div>
            <div className="w-[200px]">
              <Field id="s-amt" label="Số khác" suffix="₫">
                <input
                  id="s-amt"
                  inputMode="numeric"
                  value={amountText}
                  onChange={(e) => setAmountText(e.target.value.replace(/[^\d.]/g, ''))}
                />
              </Field>
            </div>
            {tier && (
              <p role="status" className={`sp-fit ${bonus > 0n ? 'sp-fit--ok' : ''}`}>
                <span>
                  {bonus > 0n
                    ? `Nạp từ ${formatVnd(tier.minVnd)} tặng ${tier.percent}%: thêm ${formatVnd(bonus)} tiền tặng.`
                    : `Nạp từ ${formatVnd(tier.minVnd)} thì tặng ${tier.percent}%.`}
                </span>
              </p>
            )}
            <p className="sp-panel__note">
              Tiền tặng không rút được.
              {role === 'owner' && (
                <>
                  {' '}
                  <Link href={appHref('settings/policies')} className="sp-link">
                    Sửa mức tặng
                  </Link>
                </>
              )}
            </p>
          </section>
        </div>

        <aside className="sp-detail__side flex-[0_0_360px]" aria-label="Tóm tắt">
          <section className="sp-panel" aria-labelledby="s-sum">
            <h2 className="sp-panel__title" id="s-sum">
              Tóm tắt
            </h2>
            <dl className="sp-kv">
              <dt>Tiền thật</dt>
              <dd className="sp-num">+{formatVnd(amount ?? 0n)}</dd>
              <dt>Tiền tặng</dt>
              <dd className="sp-num">+{formatVnd(bonus)}</dd>
              <dt>Số dư sau nạp</dt>
              <dd className="sp-num">{formatVnd(balance.balanceVnd + (amount ?? 0n) + bonus)}</dd>
              <dt className="border-t border-(--line) pt-2 font-semibold text-(--ink)">Thu</dt>
              <dd className="sp-num border-t border-(--line) pt-2 text-[17px] font-bold">
                {formatVnd(total)}
              </dd>
            </dl>
            <p className="sp-panel__note">Ví dùng tiền thật trước, tiền tặng sau.</p>
            <Button variant="primary" size="lg" block disabled={!canSubmit} onClick={submit}>
              Thu {formatVnd(total)}
            </Button>
            <p className="sp-panel__note">Bấm hai lần vẫn chỉ ghi một lần nạp.</p>
          </section>
        </aside>
      </div>
    </>
  );
}

/** `dd/MM/yyyy` to the day that compares as text. */
const dayOf = (text: string) => `${text.slice(6, 10)}-${text.slice(3, 5)}-${text.slice(0, 2)}`;

/** The state of a package of a customer, as the block "Gói của khách" badges it (BR-106.24). */
function stateOf(
  pack: CustomerPackage,
  today: string,
): 'active' | 'used_up' | 'expired' | 'refunded' {
  if (pack.refunded) return 'refunded';
  if (pack.remainingSessions <= 0) return 'used_up';
  return dayOf(pack.expiresAt) < today ? 'expired' : 'active';
}

const STATE_TEXT = {
  active: 'Đang dùng',
  used_up: 'Hết buổi',
  expired: 'Hết hạn',
  refunded: 'Đã hoàn',
} as const;
const STATE_BADGE = {
  active: 'sp-badge--confirmed',
  used_up: 'sp-badge--completed',
  expired: 'sp-badge--no-show',
  refunded: 'sp-badge--cancelled',
} as const;

/** Bán gói: a package is collected here at the desk and the customer has it at once; it is not an invoice (BR-106.5). */
function SellPackage({ tenantSlug }: { tenantSlug: string }) {
  const { world, apply, ctx, role, fixture } = useDesk(tenantSlug);
  const { config, packageCatalog } = useScheduleStore();
  const appHref = useAppHref(tenantSlug);
  const router = useRouter();
  const toast = useToast();
  const [customerId, setCustomerId] = useQueryState('customer', '');
  const [productId, setProductId] = useState('');

  const customer = world.customers.find((c) => c.id === customerId);
  const onSale = packageCatalog.filter((p) => p.selling);
  const product: PackageProduct | undefined = onSale.find((p) => p.id === productId);
  const variants = fixture.services.flatMap((s) =>
    s.variants.map((v) => ({ service: s, variant: v })),
  );
  const retailOf = (p: PackageProduct) =>
    variants.find((v) => v.variant.id === p.serviceVariantId)?.variant.priceVnd ?? 0n;
  const labelOf = (p: PackageProduct) => {
    const found = variants.find((v) => v.variant.id === p.serviceVariantId);
    return found ? found.service.name + ' · ' + found.variant.name : '';
  };
  const now = ctx().now;
  const today = localDate(now);
  const canSubmit = Boolean(customer) && product !== undefined;
  const owned = [...(customer?.packages ?? [])].reverse();
  const { can } = useSubscription();
  /** The package whose box is open, and which one; "Hoàn gói" is for the owner and a manager (BR-106.26). */
  const [box, setBox] = useState<{ packageId: string; kind: 'extend' | 'refund' } | null>(null);
  const [lockOpen, setLockOpen] = useState(false);
  const boxPack = box ? owned.find((p) => p.id === box.packageId) : undefined;
  const mayRefund = role === 'owner' || role === 'manager';

  function extend(pack: CustomerPackage, days: number, reason: string) {
    if (!customer) return;
    const next = packageExtendedExpiry(pack.expiresAt, now, days);
    apply((w) =>
      extendPackage(w, { customerId: customer.id, packageId: pack.id, days, reason }, ctx()),
    );
    setBox(null);
    toast({ text: `Đã gia hạn ${pack.name} tới ${next}.` });
  }

  function refund(pack: CustomerPackage, reason: string) {
    if (!customer) return;
    const preview = packageRefundPreview(pack, pack.cancelFeeVnd ?? config.packageCancelFee);
    apply((w) =>
      refundPackage(
        w,
        {
          customerId: customer.id,
          packageId: pack.id,
          reason,
          feeVnd: config.packageCancelFee,
        },
        ctx(),
      ),
    );
    setBox(null);
    toast({ text: `Đã ghi hoàn ${formatVnd(preview.amountVnd)} của ${pack.name}.` });
  }

  function submit() {
    if (!customer || !product || role === 'technician') return;
    apply((w) =>
      sellPackage(
        w,
        {
          customerId: customer.id,
          productId: product.id,
          method: 'cash',
          feeVnd: config.packageCancelFee,
        },
        ctx(),
      ),
    );
    setProductId('');
    toast({ text: `Đã bán ${product.name} cho ${customer.name}.` });
  }

  return (
    <>
      <PageHeader title="Bán gói" />
      <div className="sp-detail">
        <div className="sp-detail__main flex min-w-0 flex-[1_1_560px] flex-col gap-5">
          <KindSwitch kind="package" />
          <CustomerBox customers={world.customers} customer={customer} onPick={setCustomerId} />

          <section className="sp-panel" aria-labelledby="s-pk">
            <h2 className="sp-panel__title" id="s-pk">
              Chọn gói
            </h2>
            {onSale.length === 0 ? (
              <p className="sp-empty m-0">
                Chưa có gói nào đang bán.{' '}
                {role === 'owner' ? (
                  <Link href={appHref('settings/packages')} className="sp-link">
                    Tạo gói
                  </Link>
                ) : (
                  'Nhờ chủ cơ sở tạo gói.'
                )}
              </p>
            ) : (
              <div role="radiogroup" aria-labelledby="s-pk" className="flex flex-col gap-2">
                {onSale.map((p) => (
                  <label
                    key={p.id}
                    className={cn(
                      'sp-check flex items-start gap-3 rounded-(--radius-md) bg-(--surface-raised) px-3.5 py-3',
                      p.id === productId
                        ? 'shadow-[0_0_0_1.5px_var(--brand)]'
                        : 'shadow-[0_0_0_1px_var(--line)]',
                    )}
                  >
                    <input
                      type="radio"
                      name="pk"
                      checked={p.id === productId}
                      onChange={() => setProductId(p.id)}
                    />
                    <span className="min-w-0 flex-auto">
                      <span className="block text-[15px] leading-[22px] font-medium">{p.name}</span>
                      <span className="sp-check__hint">
                        {labelOf(p)} · hạn {p.validDays} ngày · giá lẻ {formatVnd(retailOf(p))}/buổi
                      </span>
                    </span>
                    <span className="sp-num flex-none text-[15px] leading-[22px] font-semibold whitespace-nowrap">
                      {formatVnd(p.priceVnd)}
                    </span>
                  </label>
                ))}
              </div>
            )}
            <p className="sp-panel__note">
              Gói và giá cấu hình ở Cài đặt ›{' '}
              {role === 'owner' ? (
                <Link href={appHref('settings/packages')} className="sp-link">
                  Gói liệu trình
                </Link>
              ) : (
                'Gói liệu trình'
              )}
              .
            </p>
          </section>
        </div>

        <aside className="sp-detail__side flex-[0_0_360px]" aria-label="Tóm tắt">
          <section className="sp-panel" aria-labelledby="s-sum">
            <h2 className="sp-panel__title" id="s-sum">
              Tóm tắt
            </h2>
            <dl className="sp-kv">
              <dt>Gói</dt>
              <dd className="sp-num">{product ? product.name : '—'}</dd>
              <dt>Số buổi</dt>
              <dd className="sp-num">{product ? `${product.totalSessions} buổi` : '—'}</dd>
              <dt>Hết hạn</dt>
              <dd className="sp-num">{product ? packageExpiry(now, product.validDays) : '—'}</dd>
              <dt>Giá lẻ lúc mua</dt>
              <dd className="sp-num">{product ? `${formatVnd(retailOf(product))}/buổi` : '—'}</dd>
              {config.packageCancelFee > 0n && (
                <>
                  <dt>Phí hủy</dt>
                  <dd className="sp-num">{formatVnd(config.packageCancelFee)}</dd>
                </>
              )}
              <dt className="border-t border-(--line) pt-2 font-semibold text-(--ink)">Thu</dt>
              <dd className="sp-num border-t border-(--line) pt-2 text-[17px] font-bold">
                {formatVnd(product?.priceVnd ?? 0n)}
              </dd>
            </dl>
            <p className="sp-panel__note">
              Tiền gói vào tiền trả trước, chưa là doanh thu.{' '}
              {product
                ? `Mỗi buổi dùng chuyển ${formatVnd(sessionRevenue(product.priceVnd, product.totalSessions, 1))} sang doanh thu.`
                : 'Mỗi buổi dùng chuyển một phần tiền gói sang doanh thu.'}{' '}
              Hoàn gói trừ các buổi đã dùng theo giá lẻ lúc mua và phí hủy.
            </p>
            <Button variant="primary" size="lg" block disabled={!canSubmit} onClick={submit}>
              Thu {formatVnd(product?.priceVnd ?? 0n)}
            </Button>
            <p className="sp-panel__note">Bấm hai lần vẫn chỉ ghi một lần bán.</p>
          </section>

          {customer && (
            <section className="sp-panel" aria-labelledby="s-own">
              <h2 className="sp-panel__title" id="s-own">
                Gói của {customer.name}
              </h2>
              {owned.length === 0 ? (
                <p className="sp-empty m-0">Chưa có gói nào.</p>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {owned.map((p) => {
                    const state = stateOf(p, today);
                    return (
                      <li
                        key={p.id}
                        className="flex flex-col gap-1 border-b border-(--line) pb-3 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="min-w-0 text-[14px] leading-5 font-medium">
                            {p.name}
                          </span>
                          <span className={cn('sp-badge flex-none', STATE_BADGE[state])}>
                            {STATE_TEXT[state]}
                          </span>
                        </div>
                        <span className="sp-num text-[13px] leading-[18px] text-(--ink-muted)">
                          Còn {p.remainingSessions}/{p.totalSessions} buổi · Hạn {p.expiresAt}
                        </span>
                        {p.refund && (
                          <span className="sp-num text-[13px] leading-[18px] text-(--ink-muted)">
                            Đã hoàn {formatVnd(p.refund.amountVnd)} ngày{' '}
                            {formatFullDate(localDate(p.refund.at))}
                          </span>
                        )}
                        <div className="flex flex-wrap items-start gap-x-2 gap-y-1 pt-1">
                          <div className="flex flex-col items-start gap-1">
                            <Button
                              size="sm"
                              disabled={state === 'refunded' || state === 'used_up'}
                              aria-label={`Gia hạn ${p.name}`}
                              aria-describedby={
                                state === 'refunded' || state === 'used_up'
                                  ? `own-${p.id}-extend`
                                  : undefined
                              }
                              onClick={() =>
                                can('packages_wallet')
                                  ? setBox({ packageId: p.id, kind: 'extend' })
                                  : setLockOpen(true)
                              }
                            >
                              {state !== 'refunded' &&
                                state !== 'used_up' &&
                                !can('packages_wallet') && <Lock size={16} aria-hidden="true" />}
                              Gia hạn
                            </Button>
                            {(state === 'refunded' || state === 'used_up') && (
                              <span id={`own-${p.id}-extend`} className="sp-panel__note">
                                Gói này không gia hạn được.
                              </span>
                            )}
                          </div>
                          {mayRefund && (
                            <div className="flex flex-col items-start gap-1">
                              <Button
                                size="sm"
                                disabled={state === 'refunded' || state === 'used_up'}
                                aria-label={`Hoàn ${p.name}`}
                                aria-describedby={
                                  state === 'refunded' || state === 'used_up'
                                    ? `own-${p.id}-refund`
                                    : undefined
                                }
                                onClick={() => setBox({ packageId: p.id, kind: 'refund' })}
                              >
                                Hoàn gói
                              </Button>
                              {(state === 'refunded' || state === 'used_up') && (
                                <span id={`own-${p.id}-refund`} className="sp-panel__note">
                                  {state === 'refunded'
                                    ? 'Gói đã hoàn.'
                                    : 'Gói đã hết buổi, không có gì để hoàn.'}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}
        </aside>
      </div>
      {customer && boxPack && box?.kind === 'extend' && (
        <ExtendDialog
          pack={boxPack}
          now={now}
          onSubmit={(days, reason) => extend(boxPack, days, reason)}
          onClose={() => setBox(null)}
        />
      )}
      {customer && boxPack && box?.kind === 'refund' && (
        <RefundDialog
          pack={boxPack}
          customerName={customer.name}
          feeVnd={config.packageCancelFee}
          onSubmit={(reason) => refund(boxPack, reason)}
          onClose={() => setBox(null)}
        />
      )}
      <ConfirmDialog
        open={lockOpen}
        title="Gói liệu trình có ở gói Chuyên nghiệp"
        body="Khách mua một gói nhiều buổi, mỗi buổi dùng được ghi thành doanh thu; gói chưa dùng hết thì hoàn lại theo quy tắc của cơ sở. Danh sách gói và gói của khách vẫn đọc được, và hoàn gói vẫn dùng được ở mọi gói."
        confirmLabel="Nâng cấp gói"
        backLabel="Đóng"
        onClose={() => setLockOpen(false)}
        onConfirm={() => {
          setLockOpen(false);
          router.push(appHref('settings/plan'));
        }}
      />
    </>
  );
}
