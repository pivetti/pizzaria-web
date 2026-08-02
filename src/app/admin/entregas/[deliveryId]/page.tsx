import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DeliveryDetail } from "@/components/admin/deliveries/delivery-detail";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatDateTime } from "@/features/admin/utils/format";

export const metadata: Metadata = { title: "Detalhe da entrega" };

const demoReferenceTime = "2026-07-25T15:00:00-03:00";

export default async function DeliveryDetailPage({ params }: { readonly params: Promise<{ deliveryId: string }> }) {
  const { deliveryId } = await params;
  const [delivery, employees, units] = await Promise.all([
    adminService.getDelivery(deliveryId),
    adminService.getEmployees(),
    adminService.getUnits(),
  ]);
  if (!delivery) notFound();
  const drivers = employees.filter((employee) => employee.roleCode === "DELIVERY_DRIVER");
  const unitName = units.find((unit) => unit.id === delivery.unitId)?.name ?? "Unidade não localizada";

  return (
    <AdminPage
      eyebrow="Entregas"
      title={`${delivery.orderNumber} · ${delivery.customerName}`}
      description={`Entrega demonstrativa prevista para ${formatDateTime(delivery.expectedAt)} no valor de ${formatCurrency(delivery.orderTotal)}.`}
    >
      <DemoDataNotice>Este detalhe permite simular ações localmente. Integrações com mapa, mensagens e persistência dependem de serviços futuros.</DemoDataNotice>
      <DeliveryDetail initialDelivery={delivery} drivers={drivers} unitName={unitName} referenceTime={demoReferenceTime} />
    </AdminPage>
  );
}
