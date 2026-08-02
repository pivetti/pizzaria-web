import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatDateTime, formatNumber, getStatusLabel, INVENTORY_STATUS_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Estoque" };

export default async function InventoryPage() {
  const [items, units] = await Promise.all([adminService.getInventory(), adminService.getUnits()]);
  const unitNames = new Map(units.map((unit) => [unit.id, unit.name]));
  const low = items.filter((item) => item.status === "LOW").length;
  const critical = items.filter((item) => item.status === "CRITICAL" || item.status === "OUT_OF_STOCK").length;
  const value = items.reduce((total, item) => total + item.currentQuantity * item.averageCost, 0);

  return (
    <AdminPage
      eyebrow="Gestão"
      title="Estoque"
      description="Acompanhe ingredientes, insumos, embalagens e bebidas por unidade. Nenhuma baixa automática é simulada nesta etapa."
      metrics={[
        { label: "Itens monitorados", value: formatNumber(items.length), detail: "Cadastro demonstrativo" },
        { label: "Estoque baixo", value: formatNumber(low), detail: "Exige reposição", tone: low ? "warning" : "success" },
        { label: "Situação crítica", value: formatNumber(critical), detail: "Crítico ou esgotado", tone: critical ? "danger" : "success" },
        { label: "Valor estimado", value: formatCurrency(value), detail: "Quantidade × custo médio" },
      ]}
    >
      <DemoDataNotice />
      <ResourceList
        caption="Itens em estoque"
        searchPlaceholder="Buscar item ou categoria"
        filterField="status"
        filterLabel="Todas as situações"
        fields={[
          { key: "item", label: "Item" },
          { key: "category", label: "Categoria" },
          { key: "unit", label: "Unidade" },
          { key: "quantity", label: "Quantidade" },
          { key: "minimum", label: "Mínimo" },
          { key: "status", label: "Situação", format: "status" },
          { key: "updatedAt", label: "Última movimentação" },
        ]}
        records={items.map((item) => ({
          id: item.id,
          values: {
            item: item.name,
            category: item.category,
            unit: unitNames.get(item.unitId) ?? item.unitId,
            quantity: `${formatNumber(item.currentQuantity)} ${item.unitOfMeasure}`,
            minimum: `${formatNumber(item.minimumQuantity)} ${item.unitOfMeasure}`,
            status: getStatusLabel(INVENTORY_STATUS_LABELS, item.status),
            updatedAt: formatDateTime(item.lastMovementAt),
          },
        }))}
      />
    </AdminPage>
  );
}
