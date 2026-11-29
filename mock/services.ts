// View models for the service settings. Pure functions over fixtures; no React.
import type {
  Appointment,
  Resource,
  Service,
  ServiceVariant,
  Staff,
  TenantFixture,
} from './fixtures';
import { formatDuration, formatVnd } from './format';
import {
  priceSummary,
  visibleMinutes,
  type PricedPerson,
  type PricedStaff,
  type PriceSummary,
} from './occupation';

export { priceSummary, type PricedPerson, type PriceSummary };
import { MOCK_NOW } from './time';

/** Staff who can do the service (BR-03), with the level their price follows (BR-56). */
export const capableStaff = (service: Pick<Service, 'id'>, staff: readonly Staff[]): Staff[] =>
  staff.filter((s) => s.skillServiceIds.includes(service.id));

export const pricedStaff = (staff: readonly Staff[]): PricedStaff[] =>
  staff.map((s) => ({ resourceId: s.resourceId, level: s.level }));

/** The staff that have a column in a branch; a person without a resource is left out. */
export const pricedPeople = (
  staff: readonly Staff[],
  resources: readonly Resource[],
): PricedPerson[] =>
  staff.flatMap((s) => {
    const resource = resources.find((r) => r.id === s.resourceId);
    return resource
      ? [{ resourceId: s.resourceId, level: s.level, branchId: resource.branchId }]
      : [];
  });

/** `1 giờ 45` for one variant, `1 giờ–1 giờ 30` for a service whose variants differ. */
export function durationText(variants: readonly Pick<ServiceVariant, 'segments'>[]): string {
  const minutes = variants.map(visibleMinutes);
  const low = Math.min(...minutes);
  const high = Math.max(...minutes);
  return low === high ? formatDuration(low) : `${formatDuration(low)}–${formatDuration(high)}`;
}

/** `500.000–550.000 ₫`; one number when the two agree. */
export function priceText({ low, high }: PriceSummary): string {
  if (low === high) return formatVnd(low);
  return `${formatVnd(low).replace(' ₫', '')}–${formatVnd(high)}`;
}

/** The prices of the branches for one variant, by branch id (BR-94.29). */
export const branchPriceMap = (
  branches: readonly { id: string; prices?: Record<string, bigint> | undefined }[],
  variantId: string,
): Record<string, bigint> =>
  Object.fromEntries(
    branches.flatMap((b) => {
      const price = b.prices?.[variantId];
      return price === undefined ? [] : [[b.id, price] as const];
    }),
  );

/** The lowest price over every variant, for the "từ …" column (BR-95.28). */
export function fromPrice(
  service: Service,
  branches: readonly { id: string; prices?: Record<string, bigint> | undefined }[],
  capable: readonly PricedPerson[],
): bigint {
  const ids = branches.map((b) => b.id);
  return service.variants
    .map((v) => priceSummary(v, ids, branchPriceMap(branches, v.id), capable).low)
    .reduce((low, p) => (p < low ? p : low), service.variants[0]?.priceVnd ?? 0n);
}

/** Appointments still to come that use the variant; they keep its time and price (BR-12, BR-59). */
export function upcomingCount(
  appointments: readonly Appointment[],
  variantIds: ReadonlySet<string>,
): number {
  return appointments.filter(
    (a) =>
      a.status === 'confirmed' &&
      a.startAt > MOCK_NOW &&
      a.items.some((i) => variantIds.has(i.serviceVariantId)),
  ).length;
}

export const serviceById = (fixture: TenantFixture, id: string) =>
  fixture.services.find((s) => s.id === id);
