"use client";

import { usePathname, useRouter } from "next/navigation";
import { ADMIN_UNIT_STORAGE_KEY } from "@/features/admin/utils/admin-unit";

interface AdminUnitFilterOptions {
  readonly initialUnitId?: string;
  readonly units: ReadonlyArray<{ readonly id: string }>;
  readonly allowAll?: boolean;
}

export function useAdminUnitFilter({ initialUnitId, units, allowAll = true }: AdminUnitFilterOptions) {
  const pathname = usePathname();
  const router = useRouter();
  const fallback = allowAll ? "ALL" : units[0]?.id ?? "";
  const validInitialUnit = initialUnitId && units.some((unit) => unit.id === initialUnitId) ? initialUnitId : fallback;
  const unitId = validInitialUnit;

  function selectUnit(nextValue: string) {
    const validUnit = units.some((unit) => unit.id === nextValue) ? nextValue : fallback;
    const params = new URLSearchParams(window.location.search);
    if (validUnit === "ALL") params.delete("unit"); else params.set("unit", validUnit);
    const query = params.toString();
    window.localStorage.setItem(ADMIN_UNIT_STORAGE_KEY, validUnit === "ALL" ? "all" : validUnit);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return { unitId, selectUnit } as const;
}
