import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Mesas" };

export default async function TablesPage() {
  const units = await adminService.getUnits();
  const tables = units.flatMap((unit) => unit.tables.map((table) => ({ unit, table })));
  return <AdminPage eyebrow="Unidades" title="Mesas" description="Capacidade e disponibilidade das mesas para apoio às reservas."><DemoDataNotice /><ResourceList caption="Mesas cadastradas" searchPlaceholder="Buscar mesa, código ou área" filterField="status" filterLabel="Todos os status" fields={[
    { key: "code", label: "Código" }, { key: "name", label: "Mesa" }, { key: "unit", label: "Unidade" }, { key: "capacity", label: "Lugares" }, { key: "area", label: "Área" }, { key: "status", label: "Status", format: "status" },
  ]} records={tables.map(({ unit, table }) => ({ id: table.id, values: { code: table.code, name: table.name, unit: unit.name, capacity: formatNumber(table.capacity), area: table.area, status: table.temporarilyUnavailable ? "Indisponível" : table.active ? "Ativa" : "Inativa" } }))} /></AdminPage>;
}

