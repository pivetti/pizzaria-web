import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatDateTime, formatNumber, getStatusLabel, STOCK_MOVEMENT_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Movimentações de estoque" };

export default async function StockMovementsPage() {
  const [movements, items] = await Promise.all([adminService.getStockMovements(), adminService.getInventory()]);
  const itemsById = new Map(items.map((item) => [item.id, item]));
  return (
    <AdminPage eyebrow="Estoque" title="Movimentações" description="Histórico imutável de entradas, saídas, perdas e ajustes demonstrativos.">
      <DemoDataNotice>Os movimentos exibidos são demonstrativos e não alteram o saldo do estoque.</DemoDataNotice>
      <ResourceList
        caption="Movimentações de estoque"
        searchPlaceholder="Buscar item, motivo ou responsável"
        filterField="type"
        filterLabel="Todos os movimentos"
        fields={[
          { key: "date", label: "Data" },
          { key: "item", label: "Item" },
          { key: "type", label: "Tipo", format: "status" },
          { key: "quantity", label: "Quantidade" },
          { key: "balance", label: "Saldo resultante" },
          { key: "cost", label: "Custo unitário" },
          { key: "reason", label: "Motivo" },
          { key: "employee", label: "Responsável" },
        ]}
        records={movements.map((movement) => {
          const item = itemsById.get(movement.inventoryItemId);
          const quantityUnit = item?.unitOfMeasure;
          return {
            id: movement.id,
            values: {
              date: formatDateTime(movement.occurredAt),
              item: item?.name ?? movement.inventoryItemId,
              type: getStatusLabel(STOCK_MOVEMENT_LABELS, movement.type),
              quantity: `${formatNumber(movement.quantity)}${quantityUnit ? ` ${quantityUnit}` : ""}`,
              balance: `${formatNumber(movement.resultingQuantity)}${quantityUnit ? ` ${quantityUnit}` : ""}`,
              cost: movement.unitCost === undefined ? "—" : formatCurrency(movement.unitCost),
              reason: movement.reason,
              employee: movement.performedByName,
            },
          };
        })}
      />
    </AdminPage>
  );
}
