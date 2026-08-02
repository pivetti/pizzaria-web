import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/layout/admin-shell";
import type { GlobalSearchRecord } from "@/components/admin/layout/global-search";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = {
  title: { default: "Painel administrativo", template: "%s | Administração Chefia" },
  description: "Painel administrativo da Chefia Pizzaria.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

export default async function AdminLayout({ children }: { readonly children: ReactNode }) {
  // Future authentication boundary: validate the server session and route permission here.
  const [searchIndex, units, newOrders, notifications] = await Promise.all([
    adminService.search("", 80),
    adminService.getUnits(),
    adminService.getOrders({ statuses: ["PENDING_CONFIRMATION"] }),
    adminService.getNotifications(),
  ]);
  const typeLabels: Record<(typeof searchIndex)[number]["entityType"], GlobalSearchRecord["type"]> = {
    ORDER: "pedido",
    CUSTOMER: "cliente",
    PRODUCT: "produto",
    RESERVATION: "reserva",
    PAYMENT: "pagamento",
  };
  const searchRecords: GlobalSearchRecord[] = searchIndex.map((record) => ({
    id: `${record.entityType}-${record.id}`,
    type: typeLabels[record.entityType],
    title: record.label,
    subtitle: record.description,
    href: record.href,
    keywords: record.keywords,
  }));

  return <AdminShell searchRecords={searchRecords} units={units.map((unit) => ({ id: unit.id, name: unit.name }))} newOrderCount={newOrders.length} unreadNotificationCount={notifications.filter((notification) => !notification.readAt).length}>{children}</AdminShell>;
}
