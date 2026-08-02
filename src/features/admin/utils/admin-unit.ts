export const ADMIN_UNIT_STORAGE_KEY = "chefia-admin-selected-unit";

export function withAdminUnit(href: string, unitId: string) {
  if (unitId === "all" || !href.startsWith("/admin")) return href;

  const hashIndex = href.indexOf("#");
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const withoutHash = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const [path, query = ""] = withoutHash.split("?");
  const params = new URLSearchParams(query);
  params.set("unit", unitId);
  return `${path}?${params.toString()}${hash}`;
}

export function resolveAdminUnit(value: string | string[] | undefined, units: ReadonlyArray<{ readonly id: string }>) {
  const candidate = Array.isArray(value) ? value[0] : value;
  return candidate && units.some((unit) => unit.id === candidate) ? candidate : "all";
}
