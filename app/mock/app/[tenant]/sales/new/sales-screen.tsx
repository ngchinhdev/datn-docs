'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useScheduleStore } from '@/components/mock/schedule-store';
import { useAppHref } from '@/components/mock/use-app-href';
import { useDesk } from '@/components/mock/use-desk';
import { useQueryState } from '@/components/mock/use-query-state';
import { Button } from '@/components/sapio/button';
import { Field } from '@/components/sapio/form';
import { PageHeader } from '@/components/sapio/page-header';
import { useToast } from '@/components/sapio/toast';
import { matchesPerson } from '@/mock/customers';
import { formatPhone, formatVnd } from '@/mock/format';
import { parseVnd, topupBonus, walletBalance } from '@/mock/money';
import { topupWallet } from '@/mock/money-ops';

const CHIPS = [200_000n, 500_000n, 1_000_000n, 2_000_000n];
const number = new Intl.NumberFormat('vi-VN');

/** Nạp ví (MH-30): pick a customer and an amount; the top-up is collected here, it is not an invoice (BR-105.4). */
export function SalesScreen({ tenantSlug }: { tenantSlug: string }) {
  const { world, apply, ctx, role } = useDesk(tenantSlug);
  // The rule that the owner saves in Chính sách (MH-49), "Ví và tiền tặng"; off, a top-up earns nothing.
  const { topupBonusTiers, config } = useScheduleStore();
  const tiers = config.walletBonusOn === false ? [] : topupBonusTiers;
  const appHref = useAppHref(tenantSlug);
  const toast = useToast();
  const [customerId, setCustomerId] = useQueryState('customer', '');
  const [query, setQuery] = useState('');
  const [amountText, setAmountText] = useState('1.000.000');

  const customer = world.customers.find((c) => c.id === customerId);
  const hits = useMemo(
    () =>
      query.trim() === ''
        ? []
        : world.customers.filter((c) => matchesPerson(c.name, c.phone, query)).slice(0, 6),
    [world.customers, query],
  );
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

  if (role === 'technician') {
    return (
      <div className="sp-shell__content">
        <p className="sp-empty m-0">Nạp ví do lễ tân, quản lý và chủ cơ sở làm.</p>
      </div>
    );
  }

  return (
    <>
      <PageHeader title="Nạp ví" />
      <div className="sp-detail">
        <div className="sp-detail__main flex min-w-0 flex-[1_1_560px] flex-col gap-5">
          <div className="relative min-w-[260px]">
            <Field
              id="s-c"
              label="Khách"
              help={
                customer ? undefined : 'Tìm theo số điện thoại hoặc tên. Chọn khách đã có hồ sơ.'
              }
            >
              <input
                id="s-c"
                type="search"
                autoComplete="off"
                value={customer ? `${customer.name} · ${formatPhone(customer.phone)}` : query}
                onFocus={() => {
                  if (customer) {
                    setCustomerId('');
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
                        setCustomerId(c.id);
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
