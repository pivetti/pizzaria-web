import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Unidades" };

export default async function UnitsPage() {
  const units = await adminService.getUnits();
  return <AdminPage eyebrow="Empresa" title="Unidades" description="Estrutura preparada para operar várias lojas com horários, áreas e mesas independentes." metrics={[
    { label: "Unidades cadastradas", value: formatNumber(units.length) },
    { label: "Unidades ativas", value: formatNumber(units.filter((unit) => unit.active).length), tone: "primary" },
    { label: "Áreas de entrega", value: formatNumber(units.reduce((sum, unit) => sum + unit.deliveryAreas.length, 0)) },
    { label: "Mesas", value: formatNumber(units.reduce((sum, unit) => sum + unit.tables.length, 0)) },
  ]}><DemoDataNotice /><ResourceList caption="Unidades da Chefia" searchPlaceholder="Buscar unidade, cidade ou CNPJ" filterField="status" filterLabel="Todos os status" fields={[
    { key: "name", label: "Unidade" }, { key: "taxId", label: "CNPJ" }, { key: "phone", label: "Telefone" }, { key: "email", label: "E-mail" }, { key: "address", label: "Endereço" }, { key: "city", label: "Cidade" }, { key: "postalCode", label: "CEP" }, { key: "timezone", label: "Timezone" }, { key: "orders", label: "Pedidos" }, { key: "status", label: "Status", format: "status" },
  ]} records={units.map((unit) => ({ id: unit.id, values: { name: unit.name, taxId: unit.taxId, phone: unit.phone, email: unit.email, address: `${unit.address.street}, ${unit.address.number} · ${unit.address.neighborhood}`, city: `${unit.address.city}/${unit.address.state}`, postalCode: unit.address.postalCode, timezone: unit.timezone, orders: unit.acceptsOrders ? "Aceitando" : "Pausados", status: unit.active ? "Ativa" : "Inativa" } }))} /></AdminPage>;
}
