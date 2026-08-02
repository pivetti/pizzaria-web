"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense, useEffect, useRef, useState } from "react";
import { AdminHeader } from "./admin-header";
import { AdminSidebar } from "./admin-sidebar";
import type { GlobalSearchRecord } from "./global-search";
import { ADMIN_UNIT_STORAGE_KEY } from "@/features/admin/utils/admin-unit";

const SIDEBAR_STORAGE_KEY = "chefia-admin-sidebar-collapsed";
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function AdminShell({ children, searchRecords = [], units = [], newOrderCount = 0, unreadNotificationCount = 0 }: { readonly children: ReactNode; readonly searchRecords?: readonly GlobalSearchRecord[]; readonly units?: ReadonlyArray<{ id: string; name: string }>; readonly newOrderCount?: number; readonly unreadNotificationCount?: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [selectedUnit, setSelectedUnit] = useState("all");
  const drawerRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setCollapsed(window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true"), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => drawerRef.current?.querySelector<HTMLElement>("[data-admin-drawer-close]")?.focus());
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setMobileOpen(false); return; }
      if (event.key !== "Tab" || !drawerRef.current) return;
      const focusable = Array.from(drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.setTimeout(() => returnFocusRef.current?.focus(), 0);
    };
  }, [mobileOpen]);

  function toggleCollapsed() {
    setCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  }

  function openMobileMenu() {
    returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setMobileOpen(true);
  }

  function selectUnit(unitId: string) {
    const nextUnit = unitId === "all" || units.some((unit) => unit.id === unitId) ? unitId : "all";
    const params = new URLSearchParams(window.location.search);
    if (nextUnit === "all") params.delete("unit"); else params.set("unit", nextUnit);
    const query = params.toString();
    setSelectedUnit(nextUnit);
    window.localStorage.setItem(ADMIN_UNIT_STORAGE_KEY, nextUnit);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <div className="admin-root" data-sidebar-collapsed={collapsed}>
      <Suspense fallback={null}><AdminUnitQuerySync units={units} onUnitChange={setSelectedUnit} /></Suspense>
      <a className="admin-skip-link" href="#admin-main-content">Ir para o conteúdo principal</a>
      <div className="admin-desktop-sidebar"><AdminSidebar collapsed={collapsed} onToggleCollapsed={toggleCollapsed} selectedUnit={selectedUnit} /></div>
      <div className="admin-workspace">
        <AdminHeader collapsed={collapsed} onOpenMobile={openMobileMenu} onToggleSidebar={toggleCollapsed} searchRecords={searchRecords} units={units} newOrderCount={newOrderCount} unreadNotificationCount={unreadNotificationCount} selectedUnit={selectedUnit} onSelectUnit={selectUnit} />
        <main className="admin-main" id="admin-main-content" tabIndex={-1}>{children}</main>
      </div>
      {mobileOpen && (
        <div className="admin-mobile-layer">
          <button aria-label="Fechar menu" className="admin-mobile-backdrop" onClick={() => setMobileOpen(false)} type="button" />
          <div aria-label="Menu administrativo" aria-modal="true" className="admin-mobile-drawer" ref={drawerRef} role="dialog"><AdminSidebar mobile onClose={() => setMobileOpen(false)} selectedUnit={selectedUnit} /></div>
        </div>
      )}
    </div>
  );
}

function AdminUnitQuerySync({ units, onUnitChange }: { readonly units: ReadonlyArray<{ id: string }>; readonly onUnitChange: (unitId: string) => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(query);
      const fromUrl = params.get("unit");
      const fromStorage = window.localStorage.getItem(ADMIN_UNIT_STORAGE_KEY);
      const isKnownUnit = (value: string | null): value is string => value === "all" || Boolean(value && units.some((unit) => unit.id === value));
      const nextUnit = isKnownUnit(fromUrl) ? fromUrl : isKnownUnit(fromStorage) ? fromStorage : "all";

      onUnitChange(nextUnit);
      window.localStorage.setItem(ADMIN_UNIT_STORAGE_KEY, nextUnit);

      const urlMatchesSelection = fromUrl === nextUnit || (!fromUrl && nextUnit === "all");
      if (!urlMatchesSelection) {
        if (nextUnit === "all") params.delete("unit"); else params.set("unit", nextUnit);
        const nextQuery = params.toString();
        router.replace(nextQuery ? `${pathname}?${nextQuery}` : pathname, { scroll: false });
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [onUnitChange, pathname, query, router, units]);

  return null;
}
