"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { withAdminUnit } from "@/features/admin/utils/admin-unit";
import { AdminIcon } from "../ui/admin-icon";
import { Button } from "../ui/button";
import { Breadcrumb } from "./breadcrumb";
import { GlobalSearch, type GlobalSearchRecord } from "./global-search";

interface AdminHeaderProps {
  readonly collapsed: boolean;
  readonly onOpenMobile: () => void;
  readonly onToggleSidebar: () => void;
  readonly searchRecords?: readonly GlobalSearchRecord[];
  readonly newOrderCount?: number;
  readonly units?: ReadonlyArray<{ id: string; name: string }>;
  readonly unreadNotificationCount?: number;
  readonly selectedUnit: string;
  readonly onSelectUnit: (unitId: string) => void;
}

export function AdminHeader({ collapsed, onOpenMobile, onToggleSidebar, searchRecords = [], newOrderCount = 0, unreadNotificationCount = 0, units = [], selectedUnit, onSelectUnit }: AdminHeaderProps) {
  return (
    <header className="admin-header">
      <div className="admin-header-start">
        <button aria-label="Abrir menu" className="admin-header-menu-button admin-only-mobile" onClick={onOpenMobile} type="button"><AdminIcon name="panel-left" /></button>
        <button aria-label={collapsed ? "Expandir barra lateral" : "Recolher barra lateral"} className="admin-header-menu-button admin-only-desktop" onClick={onToggleSidebar} type="button"><AdminIcon name="panel-left" /></button>
        <Breadcrumb selectedUnit={selectedUnit} />
      </div>

      <div className="admin-header-search"><GlobalSearch records={searchRecords} selectedUnit={selectedUnit} /></div>

      <div className="admin-header-actions">
        <label className="admin-unit-select">
          <span className="admin-visually-hidden">Unidade atual</span>
          <AdminIcon name="stores" size={17} />
          <select aria-label="Selecionar unidade" value={selectedUnit} onChange={(event) => onSelectUnit(event.currentTarget.value)}>
            <option value="all">Todas as unidades</option>
            {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
          </select>
          <AdminIcon name="chevron-down" size={14} />
        </label>

        <Link aria-label={`${newOrderCount} novos pedidos`} className="admin-new-orders" href={withAdminUnit("/admin/pedidos?status=PENDING_CONFIRMATION", selectedUnit)}>
          <span>{newOrderCount}</span><span className="admin-new-orders-label">novos pedidos</span>
        </Link>

        <Button ariaLabel="Criar novo pedido" className="admin-new-order-button" href="/pedido" variant="primary"><AdminIcon name="plus" size={18} /><span>Novo pedido</span></Button>

        <HeaderMenu
          button={<><AdminIcon name="bell" />{unreadNotificationCount > 0 ? <span className="admin-notification-dot" aria-hidden="true" /> : null}</>}
          label={`${unreadNotificationCount} notificações não lidas`}
        >
          <div className="admin-header-menu-heading"><strong>Notificações</strong><Link href={withAdminUnit("/admin/notificacoes", selectedUnit)} role="menuitem">Ver todas</Link></div>
          <Link href={withAdminUnit("/admin/pedidos?status=PENDING_CONFIRMATION", selectedUnit)} role="menuitem"><span className="admin-menu-item-icon admin-menu-item-icon--primary"><AdminIcon name="orders" size={17} /></span><span><strong>Novo pedido aguardando</strong><small>Pedido demonstrativo recebido agora</small></span></Link>
          <Link href={withAdminUnit("/admin/estoque/alertas", selectedUnit)} role="menuitem"><span className="admin-menu-item-icon admin-menu-item-icon--warning"><AdminIcon name="warning" size={17} /></span><span><strong>Estoque baixo</strong><small>2 itens precisam de atenção</small></span></Link>
        </HeaderMenu>

        <HeaderMenu
          button={<><span className="admin-user-avatar">CP</span><span className="admin-user-copy"><strong>Proprietário</strong><small>Modo demonstração</small></span><AdminIcon name="chevron-down" size={14} /></>}
          label="Abrir menu do usuário"
          wide
        >
          <div className="admin-header-menu-heading admin-header-user-summary"><span className="admin-user-avatar">CP</span><span><strong>Proprietário</strong><small>OWNER · Demonstração</small></span></div>
          <Link href={withAdminUnit("/admin/configuracoes", selectedUnit)} role="menuitem"><AdminIcon name="settings" size={17} /><span>Configurações</span></Link>
          <Link href="/" role="menuitem"><AdminIcon name="external-link" size={17} /><span>Ver site público</span></Link>
        </HeaderMenu>
      </div>
    </header>
  );
}

function HeaderMenu({ button, label, children, wide = false }: { readonly button: ReactNode; readonly label: string; readonly children: ReactNode; readonly wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); triggerRef.current?.focus(); }
      if (!rootRef.current || !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      const items = Array.from(rootRef.current.querySelectorAll<HTMLElement>("[role=menuitem]"));
      if (!items.length) return;
      event.preventDefault();
      const currentIndex = items.findIndex((item) => item === document.activeElement);
      if (event.key === "Home") { items[0].focus(); return; }
      if (event.key === "End") { items[items.length - 1].focus(); return; }
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const nextIndex = currentIndex < 0 ? (direction === 1 ? 0 : items.length - 1) : (currentIndex + direction + items.length) % items.length;
      items[nextIndex].focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div className="admin-header-menu" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }} ref={rootRef}>
      <button
        aria-controls={panelId}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={label}
        className="admin-header-menu-trigger"
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            window.requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus());
          }
        }}
        ref={triggerRef}
        type="button"
      >
        {button}
      </button>
      {open && <div className={`admin-header-menu-panel${wide ? " admin-header-menu-panel--wide" : ""}`} id={panelId} onClick={() => setOpen(false)} role="menu">{children}</div>}
    </div>
  );
}
