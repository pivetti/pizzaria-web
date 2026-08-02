import Link from "next/link";
import { AdminPage, AdminSection, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { adminService } from "@/features/admin/services/admin-service";
import { formatDateTime, formatNumber, getStatusLabel, INVENTORY_STATUS_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Alertas de estoque" };

export default async function StockAlertsPage() {
  const severity = { OUT_OF_STOCK: 0, CRITICAL: 1, LOW: 2, NORMAL: 3 } as const;
  const items = (await adminService.getInventory())
    .filter((item) => item.status !== "NORMAL")
    .sort((left, right) => severity[left.status] - severity[right.status]);
  return (
    <AdminPage eyebrow="Estoque" title="Alertas de estoque" description="Priorize reposições e acompanhe itens que atingiram o mínimo operacional.">
      <DemoDataNotice />
      <AdminSection title={`${formatNumber(items.length)} alertas ativos`} description="Ordenados pela criticidade demonstrativa.">
        {items.length ? (
          <ul className="divide-y divide-[#ebe8e1]">
            {items.map((item) => (
              <li key={item.id} className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-[#242424]">{item.name}</h3><span className={`rounded-full border px-2 py-1 text-xs font-semibold ${item.status === "LOW" ? "border-[#edd28e] bg-[#fff8e5] text-[#805100]" : "border-[#edb4ae] bg-[#fff1f0] text-[#9f2017]"}`}>{getStatusLabel(INVENTORY_STATUS_LABELS, item.status)}</span></div>
                  <p className="mt-1 text-sm text-[#667085]">Saldo: {formatNumber(item.currentQuantity)} {item.unitOfMeasure} · Mínimo: {formatNumber(item.minimumQuantity)} {item.unitOfMeasure} · Atualizado {formatDateTime(item.lastMovementAt)}</p>
                </div>
                <Link href="/admin/estoque/movimentacoes" className="inline-flex min-h-10 shrink-0 items-center font-semibold text-[#8b5700]">Ver movimentos →</Link>
              </li>
            ))}
          </ul>
        ) : <p className="py-8 text-center text-sm text-[#667085]">Nenhum alerta de estoque no conjunto demonstrativo.</p>}
      </AdminSection>
    </AdminPage>
  );
}
