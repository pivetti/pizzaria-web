import type { Metadata } from "next";
import { DeliveryBoard } from "@/components/admin/deliveries/delivery-board";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { adminService } from "@/features/admin/services/admin-service";
import { formatNumber } from "@/features/admin/utils/format";
import { resolveAdminUnit } from "@/features/admin/utils/admin-unit";

export const metadata: Metadata = { title: "Entregas" };

const demoReferenceTime = "2026-07-25T15:00:00-03:00";

export default async function DeliveriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const [deliveries, employees, units] = await Promise.all([
    adminService.getDeliveries(),
    adminService.getEmployees(),
    adminService.getUnits(),
  ]);
  const unitId = resolveAdminUnit(params.unit, units);
  const scopedDeliveries = unitId === "all" ? deliveries : deliveries.filter((delivery) => delivery.unitId === unitId);
  const drivers = employees.filter((employee) => employee.roleCode === "DELIVERY_DRIVER");
  const active = scopedDeliveries.filter((delivery) => !["DELIVERED", "FAILED", "CANCELED"].includes(delivery.status));
  const delayed = active.filter((delivery) => Date.parse(delivery.expectedAt) < Date.parse(demoReferenceTime));

  return (
    <AdminPage
      eyebrow="Operação"
      title="Entregas"
      description="Acompanhe atribuição, saída, rota e conclusão das entregas em uma visão operacional por status."
      metrics={[
        { label: "Em operação", value: formatNumber(active.length), detail: "Aguardando, atribuídas ou em rota" },
        { label: "Aguardando entregador", value: formatNumber(scopedDeliveries.filter((delivery) => delivery.status === "WAITING_ASSIGNMENT").length), tone: "warning" },
        { label: "Em rota", value: formatNumber(scopedDeliveries.filter((delivery) => delivery.status === "OUT_FOR_DELIVERY").length) },
        { label: "Atrasadas", value: formatNumber(delayed.length), tone: delayed.length ? "danger" : "success" },
      ]}
    >
      <DemoDataNotice>Atribuições e mudanças de status ficam somente no navegador e são descartadas ao recarregar. Nenhum entregador ou cliente real é notificado.</DemoDataNotice>
      <DeliveryBoard deliveries={deliveries} drivers={drivers} units={units} referenceTime={demoReferenceTime} initialUnitId={unitId === "all" ? undefined : unitId} />
    </AdminPage>
  );
}
