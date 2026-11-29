'use client';

import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { useAccountStore } from '@/components/mock/account-store';
import { useTenantRoot } from '@/components/mock/tenant-root';
import { tenantFixtures, type Staff } from '@/mock/fixtures';

interface StaffStore {
  /** The people who take bookings: the calendar, the booking page and the services read these. */
  staff: Staff[];
  /** Everybody with a profile, those who stopped taking bookings too (MH-47, MH-48). */
  everyone: Staff[];
  /** Replaces one member of staff by resource id, or adds a new one. */
  save: (member: Staff) => void;
  /** Replaces several at once, so none overwrites another. */
  saveMany: (members: Staff[]) => void;
  /** Staff level names, lowest first (BR-95.15). */
  levels: string[];
  setLevels: (names: string[]) => void;
}

const StaffContext = createContext<StaffStore | null>(null);

/** Staff of the tenant being viewed, so an edit shows up in every page of the app at once. */
export function StaffStoreProvider({
  tenantSlug,
  children,
}: {
  tenantSlug: string;
  children: ReactNode;
}) {
  const fixture = tenantFixtures.find((f) => f.tenant.slug === tenantSlug) ?? tenantFixtures[0]!;
  const { joiners } = useAccountStore();
  const root = useTenantRoot();
  const edited = root.staff[tenantSlug];
  const everyone = useMemo(() => {
    const joined = joiners[tenantSlug] ?? [];
    if (!edited) return [...fixture.staff, ...joined];
    // Someone who joined after the last edit still shows up.
    return [...edited, ...joined.filter((j) => !edited.some((s) => s.resourceId === j.resourceId))];
  }, [edited, fixture, joiners, tenantSlug]);
  const staff = useMemo(() => everyone.filter((s) => !s.archivedAt), [everyone]);
  const { setStaff, setLevels: setLevelsOf } = root;
  const save = useCallback(
    (member: Staff) => {
      const known = everyone.some((s) => s.resourceId === member.resourceId);
      setStaff(
        tenantSlug,
        known
          ? everyone.map((s) => (s.resourceId === member.resourceId ? member : s))
          : [...everyone, member],
      );
    },
    [setStaff, everyone, tenantSlug],
  );
  const saveMany = useCallback(
    (members: Staff[]) =>
      setStaff(
        tenantSlug,
        everyone.map((s) => members.find((m) => m.resourceId === s.resourceId) ?? s),
      ),
    [setStaff, everyone, tenantSlug],
  );
  const levels = root.levels[tenantSlug] ?? fixture.staffLevels;
  const setLevels = useCallback(
    (names: string[]) => setLevelsOf(tenantSlug, names),
    [setLevelsOf, tenantSlug],
  );
  const value = useMemo(
    () => ({ staff, everyone, save, saveMany, levels, setLevels }),
    [staff, everyone, save, saveMany, levels, setLevels],
  );
  return <StaffContext.Provider value={value}>{children}</StaffContext.Provider>;
}

export function useStaffStore() {
  const store = useContext(StaffContext);
  if (!store) throw new Error('useStaffStore() needs <StaffStoreProvider>');
  return store;
}
