/*
 * Pure functions over one service variant: what it occupies, what the customer sees, what it
 * costs. Sample for `packages/scheduling-core`.
 */
import { length, normalize, type Interval } from './intervals.ts';
import type { ServiceSegment, ServiceVariant } from './fixtures/types.ts';

/** Value of the staff choice that lets the system assign the person (BR-14). */
export const ANY_STAFF = 'any';

/** Resource types a variant uses, in order of first use. */
export function resourceTypesOf(variant: Pick<ServiceVariant, 'segments'>): string[] {
  return [...new Set(variant.segments.flatMap((s) => s.resourceTypeIds))];
}

const originOf = (segments: readonly ServiceSegment[]) =>
  segments.length ? Math.min(...segments.map((s) => s.startMinute)) : 0;

/**
 * BR-51: the part the customer sees runs from the start of the first `work` segment to the end
 * of the last one, `wait` in between included. Minutes from the start of the first segment.
 */
export function visibleRange(variant: Pick<ServiceVariant, 'segments'>): Interval {
  const { segments } = variant;
  const work = segments.filter((s) => s.kind === 'work');
  const base = work.length ? work : segments;
  if (!base.length) return [0, 0];
  return [Math.min(...base.map((s) => s.startMinute)), Math.max(...base.map((s) => s.endMinute))];
}

/** Minutes the customer is in the shop, for the "1 giờ 45" shown to them. */
export const visibleMinutes = (variant: Pick<ServiceVariant, 'segments'>) => {
  const [from, to] = visibleRange(variant);
  return to - from;
};

/** Minutes of `prep` before the customer's time (BR-51). */
export const prepMinutes = (variant: Pick<ServiceVariant, 'segments'>) =>
  visibleRange(variant)[0] - originOf(variant.segments);

/**
 * BR-04, BR-52: when resource type `typeId` is held, relative to the start of the first segment:
 * its segments plus the cleanup that starts when the last of them ends.
 */
export function occupation(
  variant: Pick<ServiceVariant, 'segments' | 'cleanupMinutes'>,
  typeId: string,
): Interval[] {
  const mine = variant.segments.filter((s) => s.resourceTypeIds.includes(typeId));
  if (!mine.length) return [];
  const parts: Interval[] = mine.map((s) => [s.startMinute, s.endMinute]);
  const cleanup = variant.cleanupMinutes[typeId] ?? 0;
  if (cleanup > 0) {
    const lastEnd = Math.max(...mine.map((s) => s.endMinute));
    parts.push([lastEnd, lastEnd + cleanup]);
  }
  return normalize(parts);
}

export interface TypeLoad {
  typeId: string;
  /** Minutes held, cleanup included. */
  busy: number;
  /** Minutes inside the first-to-last segment during which the type is free. */
  gap: number;
  cleanup: number;
}

/** For the "Tóm tắt" panel: how long each resource type is held. */
export function busyMinutes(
  variant: Pick<ServiceVariant, 'segments' | 'cleanupMinutes'>,
): TypeLoad[] {
  return resourceTypesOf(variant).map((typeId) => {
    const mine = variant.segments.filter((s) => s.resourceTypeIds.includes(typeId));
    const used = length(normalize(mine.map((s): Interval => [s.startMinute, s.endMinute])));
    const span =
      Math.max(...mine.map((s) => s.endMinute)) - Math.min(...mine.map((s) => s.startMinute));
    return {
      typeId,
      busy: length(occupation(variant, typeId)),
      gap: span - used,
      cleanup: variant.cleanupMinutes[typeId] ?? 0,
    };
  });
}

export interface PricedStaff {
  resourceId: string;
  /** 1-based, as `Staff.level`. */
  level: number;
}

/** The surcharge of a level; none past the end of the list (BR-95.26). */
export const surchargeAt = (
  variant: Pick<ServiceVariant, 'levelSurcharges'>,
  level: number,
): bigint => variant.levelSurcharges?.[level - 1] ?? 0n;

/** BR-95.27: the price of the branch (`priceVnd` of a variant already priced for its branch) plus the surcharge of the level. */
export const priceAtLevel = (
  variant: Pick<ServiceVariant, 'priceVnd' | 'levelSurcharges'>,
  level: number,
): bigint => variant.priceVnd + surchargeAt(variant, level);

/**
 * BR-56, BR-95.28: a chosen person charges the price of their level; `ANY_STAFF` charges the price
 * of the lowest level among `staff` (the people who can do the service), and of level 1 when there
 * is nobody.
 */
export function priceFor(
  variant: Pick<ServiceVariant, 'priceVnd' | 'levelSurcharges'>,
  who: string,
  staff: readonly PricedStaff[],
): bigint {
  if (who !== ANY_STAFF) {
    const person = staff.find((s) => s.resourceId === who);
    return priceAtLevel(variant, person?.level ?? 1);
  }
  const lowest = staff.length === 0 ? 1 : Math.min(...staff.map((s) => s.level));
  return priceAtLevel(variant, lowest);
}

/** Lowest and highest price a customer can pay for the variant among `staff`: "Bất kỳ ai" and the dearest person. */
export function priceRange(
  variant: Pick<ServiceVariant, 'priceVnd' | 'levelSurcharges'>,
  staff: readonly PricedStaff[],
): [bigint, bigint] {
  const low = priceFor(variant, ANY_STAFF, staff);
  const high = staff.reduce((top, s) => {
    const price = priceAtLevel(variant, s.level);
    return price > top ? price : top;
  }, low);
  return [low, high];
}

/** A person with the level and the branch their price follows (BR-95.27). */
export interface PricedPerson extends PricedStaff {
  branchId: string;
}

/** The lowest and the highest price a customer can pay for a variant. */
export interface PriceSummary {
  low: bigint;
  high: bigint;
}

/**
 * BR-95.28. Per branch in use that has somebody who can do the service: the price of the branch
 * (`branchPrices`, else `variant.priceVnd`) plus the surcharge of the lowest level among them. `low`
 * is the cheapest of those; `high` the dearest person in any branch. Nobody can do it anywhere:
 * the price of level 1 in the cheapest branch.
 */
export function priceSummary(
  variant: Pick<ServiceVariant, 'priceVnd' | 'levelSurcharges'>,
  branchIds: readonly string[],
  branchPrices: Readonly<Record<string, bigint>>,
  capable: readonly PricedPerson[],
): PriceSummary {
  const base = (branchId: string) => branchPrices[branchId] ?? variant.priceVnd;
  const at = (branchId: string, level: number) => base(branchId) + surchargeAt(variant, level);
  const inUse = capable.filter((p) => branchIds.includes(p.branchId));
  const served = branchIds.filter((id) => inUse.some((p) => p.branchId === id));
  if (served.length === 0) {
    const prices = (branchIds.length > 0 ? branchIds : [null]).map((id) =>
      id === null ? variant.priceVnd + surchargeAt(variant, 1) : at(id, 1),
    );
    const low = prices.reduce((a, p) => (p < a ? p : a));
    return { low, high: low };
  }
  const lows = served.map((id) =>
    at(id, Math.min(...inUse.filter((p) => p.branchId === id).map((p) => p.level))),
  );
  const low = lows.reduce((a, p) => (p < a ? p : a));
  const high = inUse.reduce((top, p) => {
    const price = at(p.branchId, p.level);
    return price > top ? price : top;
  }, low);
  return { low, high };
}
