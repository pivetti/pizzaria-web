import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Áreas de entrega" };

export default async function DeliveryAreasPage() {
  const units = await adminService.getUnits();
  const areas = units.flatMap((unit) => unit.deliveryAreas.map((area) => ({ unit, area })));
  return <AdminPage eyebrow="Unidades" title="Áreas de entrega" description="Taxas, mínimos e estimativas por região. Raios, CEPs e polígonos ficam preparados para integração futura com mapas."><DemoDataNotice /><ResourceList caption="Áreas atendidas" searchPlaceholder="Buscar área, bairro ou cidade" filterField="status" filterLabel="Todos os status" fields={[
    { key: "area", label: "Área" }, { key: "unit", label: "Unidade" }, { key: "neighborhoods", label: "Bairros" }, { key: "city", label: "Cidade" }, { key: "fee", label: "Taxa" }, { key: "minimum", label: "Pedido mínimo" }, { key: "estimate", label: "Estimativa" }, { key: "status", label: "Status", format: "status" },
  ]} records={areas.map(({ unit, area }) => ({ id: area.id, values: { area: area.name, unit: unit.name, neighborhoods: `${area.neighborhoods.slice(0, 3).join(", ")}${area.neighborhoods.length > 3 ? ` +${formatNumber(area.neighborhoods.length - 3)}` : ""}`, city: area.city, fee: formatCurrency(area.fee), minimum: formatCurrency(area.minimumOrder), estimate: `${formatNumber(area.estimatedMinutes)} min`, status: area.active ? "Ativa" : "Inativa" } }))} /></AdminPage>;
}

