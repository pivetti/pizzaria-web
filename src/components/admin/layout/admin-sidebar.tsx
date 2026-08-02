"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { adminNavigation, isAdminNavigationActive } from "@/features/admin/navigation";
import { withAdminUnit } from "@/features/admin/utils/admin-unit";
import { AdminIcon } from "../ui/admin-icon";
import { DemoBadge } from "../ui/demo-badge";

function isChildActive(pathname: string, href: string, siblings: readonly { readonly href: string }[]) {
  if (pathname === href) return true;
  if (!pathname.startsWith(`${href}/`)) return false;
  return !siblings.some((sibling) => sibling.href !== href && (pathname === sibling.href || pathname.startsWith(`${sibling.href}/`)));
}

export interface AdminSidebarProps {
  readonly collapsed?: boolean;
  readonly mobile?: boolean;
  readonly onClose?: () => void;
  readonly onToggleCollapsed?: () => void;
  readonly selectedUnit?: string;
}

export function AdminSidebar({ collapsed = false, mobile = false, onClose, onToggleCollapsed, selectedUnit = "all" }: AdminSidebarProps) {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const compact = collapsed && !mobile;

  return (
    <aside aria-label="Navegação administrativa" className="admin-sidebar" data-collapsed={compact}>
      <div className="admin-sidebar-brand">
        <Link aria-label="Chefia Pizzaria — painel administrativo" href={withAdminUnit("/admin", selectedUnit)} onClick={onClose}>
          <span className="admin-brand-mark">C</span>
          <span className="admin-brand-copy"><strong>CHEFIA</strong><small>ADMINISTRAÇÃO</small></span>
        </Link>
        {mobile ? (
          <button aria-label="Fechar menu" className="admin-sidebar-control" data-admin-drawer-close onClick={onClose} type="button"><AdminIcon name="close" /></button>
        ) : (
          <button aria-label={compact ? "Expandir barra lateral" : "Recolher barra lateral"} className="admin-sidebar-control" onClick={onToggleCollapsed} type="button"><AdminIcon name="panel-left" /></button>
        )}
      </div>

      <nav className="admin-sidebar-scroll">
        {adminNavigation.map((section) => (
          <div className="admin-nav-section" key={section.label}>
            <p>{section.label}</p>
            <ul>
              {section.items.map((item) => {
                const active = isAdminNavigationActive(pathname, item.href);
                const childActive = item.children?.some((child) => isChildActive(pathname, child.href, item.children ?? [])) ?? false;
                const expanded = !compact && (openGroups[item.href] ?? childActive);
                return (
                  <li key={item.href}>
                    <div className="admin-nav-row">
                      <Link aria-current={pathname === item.href ? "page" : undefined} className={`admin-nav-item${active ? " is-active" : ""}`} href={withAdminUnit(item.href, selectedUnit)} onClick={onClose} title={compact ? item.label : undefined}>
                        <AdminIcon className="admin-nav-icon" name={item.icon} />
                        <span className="admin-nav-label">{item.label}</span>
                        {compact && <span className="admin-nav-tooltip" role="tooltip">{item.label}</span>}
                      </Link>
                      {item.children && !compact && (
                        <button aria-expanded={expanded} aria-label={`${expanded ? "Recolher" : "Expandir"} submenu de ${item.label}`} onClick={() => setOpenGroups((current) => ({ ...current, [item.href]: !expanded }))} type="button">
                          <AdminIcon className={expanded ? "is-rotated" : undefined} name="chevron-down" size={16} />
                        </button>
                      )}
                    </div>
                    {item.children && expanded && (
                      <ul className="admin-nav-sublist">
                        {item.children.map((child) => (
                          <li key={child.href}><Link aria-current={pathname === child.href ? "page" : undefined} className={isChildActive(pathname, child.href, item.children ?? []) ? "is-active" : undefined} href={withAdminUnit(child.href, selectedUnit)} onClick={onClose}>{child.label}</Link></li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        <DemoBadge compact={compact} />
        <Link aria-label="Abrir site público" href="/" onClick={onClose} title={compact ? "Ver site" : undefined}><AdminIcon name="external-link" /><span>Ver site</span>{compact && <span className="admin-nav-tooltip" role="tooltip">Ver site</span>}</Link>
      </div>
    </aside>
  );
}
