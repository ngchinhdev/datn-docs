'use client';

import { useMemo } from 'react';
import { useScheduleStore } from '@/components/mock/schedule-store';
import { useServiceStore } from '@/components/mock/service-store';
import { useStaffStore } from '@/components/mock/staff-store';
import { tenantFixtures, type TenantFixture } from '@/mock/fixtures';
import { applyBranchPrices } from '@/mock/shop';

/**
 * The tenant's fixture with what the session changed: staff skills, services, appointments,
 * customers and pets, and what Cài đặt keeps: the first branch with its hours and prices, resource
 * types, resources, policies, packages, bonus tiers and the rest. Screens that look things up or
 * ask for free times read this one; the other branches of Cài đặt are in the store.
 */
export function useLiveFixture(tenantSlug: string): TenantFixture {
  const base = tenantFixtures.find((f) => f.tenant.slug === tenantSlug) ?? tenantFixtures[0]!;
  const { staff, everyone, levels } = useStaffStore();
  const { services } = useServiceStore();
  const store = useScheduleStore();
  const {
    appointments,
    customers,
    shifts,
    rotaDays,
    leaves,
    staffSeesCustomerPhone,
    policies,
    branch,
    resourceTypes,
    resources,
    packageCatalog,
    topupBonusTiers,
    config,
  } = store;
  const stopped = useMemo(
    () => new Set(everyone.filter((s) => s.archivedAt).map((s) => s.resourceId)),
    [everyone],
  );
  return useMemo(
    () => ({
      ...base,
      staff,
      staffLevels: levels,
      // BR-02: the branch may price a variant on its own. A service out of use stays in the list,
      // so the appointments already booked keep their names, but no customer page offers it (BR-94.12).
      services: applyBranchPrices(
        services.map((s) => (s.archivedAt ? { ...s, bookableOnline: false } : s)),
        branch.prices,
      ),
      appointments,
      customers,
      shifts,
      // Calendar and free times know the first branch only.
      rotaDays: rotaDays
        .filter((k) => k.startsWith(`${branch.id}|`))
        .map((k) => k.slice(branch.id.length + 1)),
      staffTimeOff: leaves,
      staffSeesCustomerPhone,
      policies,
      // Calendar, shifts and services of the mock know the first branch only; the branches added
      // in Cài đặt live in the store and show on Chi nhánh and Tài nguyên.
      branches: [branch],
      resourceTypes,
      // A person who stopped taking bookings has no column (BR-95.14).
      resources: resources.filter((r) => r.branchId === branch.id && !stopped.has(r.id)),
      packageCatalog,
      topupBonusTiers,
      config,
    }),
    [
      base,
      staff,
      levels,
      stopped,
      services,
      appointments,
      customers,
      shifts,
      rotaDays,
      leaves,
      staffSeesCustomerPhone,
      policies,
      branch,
      resourceTypes,
      resources,
      packageCatalog,
      topupBonusTiers,
      config,
    ],
  );
}
