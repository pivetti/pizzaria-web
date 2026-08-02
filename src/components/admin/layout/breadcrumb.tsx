"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminNavigation } from "@/features/admin/navigation";
import { withAdminUnit } from "@/features/admin/utils/admin-unit";
import { AdminIcon } from "../ui/admin-icon";

const navigationLabels = new Map<string, string>([["/admin", "Visão geral"]]);

for (const section of adminNavigation) {
  for (const item of section.items) {
    navigationLabels.set(item.href, item.label);
    for (const child of item.children ?? []) navigationLabels.set(child.href, child.label);
  }
}

function humanizeSegment(segment: string) {
  const decoded = decodeURIComponent(segment).replaceAll("-", " ");
  return decoded.charAt(0).toUpperCase() + decoded.slice(1);
}

export function Breadcrumb({ selectedUnit = "all" }: { readonly selectedUnit?: string }) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const crumbs = segments.map((segment, index) => {
    const href = `/${segments.slice(0, index + 1).join("/")}`;
    return { href, label: navigationLabels.get(href) ?? humanizeSegment(segment) };
  });

  return (
    <nav aria-label="Navegação estrutural" className="admin-breadcrumb">
      <ol>
        {crumbs.map((crumb, index) => {
          const current = index === crumbs.length - 1;
          return (
            <li key={crumb.href}>
              {index > 0 && <AdminIcon className="admin-breadcrumb-separator" name="chevron-right" size={14} />}
              {current ? <span aria-current="page">{crumb.label}</span> : <Link href={withAdminUnit(crumb.href, selectedUnit)}>{crumb.label}</Link>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
