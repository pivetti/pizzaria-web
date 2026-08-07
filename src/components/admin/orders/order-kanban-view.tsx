"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { Button } from "@/components/admin/ui/button";
import { useAdminUnitFilter } from "@/components/admin/layout/use-admin-unit-filter";
import { withAdminUnit } from "@/features/admin/utils/admin-unit";
import type { Order, OrderStatus, StoreUnit } from "@/features/admin/types";
import {
  FULFILLMENT_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  formatCurrency,
  formatElapsed,
  formatNumber,
} from "@/features/admin/utils/format";
import {
  getNextOrderStatus,
  isOrderDelayed,
  OrderStatusBadge,
} from "./order-status-badge";

export interface OrderKanbanViewProps {
  readonly initialOrders: ReadonlyArray<Order>;
  readonly units: ReadonlyArray<StoreUnit>;
  readonly referenceTime: string;
  readonly initialUnitId?: string;
}

interface KanbanColumnDefinition {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly statuses: ReadonlyArray<OrderStatus>;
  readonly accent: string;
}

const columns: ReadonlyArray<KanbanColumnDefinition> = [
  {
    id: "new",
    label: "Novos",
    description: "Aguardando pagamento ou confirmação",
    statuses: ["DRAFT", "PENDING_PAYMENT", "PENDING_CONFIRMATION"],
    accent: "bg-warning",
  },
  {
    id: "confirmed",
    label: "Confirmados",
    description: "Prontos para entrar na cozinha",
    statuses: ["CONFIRMED"],
    accent: "bg-info",
  },
  {
    id: "preparing",
    label: "Em preparação",
    description: "Pedidos em produção",
    statuses: ["PREPARING"],
    accent: "bg-primary",
  },
  {
    id: "ready",
    label: "Prontos",
    description: "Aguardando retirada ou despacho",
    statuses: ["READY"],
    accent: "bg-success",
  },
  {
    id: "delivery",
    label: "Em entrega",
    description: "Pedidos em rota",
    statuses: ["OUT_FOR_DELIVERY"],
    accent: "bg-info",
  },
  {
    id: "completed",
    label: "Concluídos",
    description: "Fluxo operacional encerrado",
    statuses: ["COMPLETED"],
    accent: "bg-success",
  },
];

function summarizeItems(order: Order) {
  const names = order.items.slice(0, 2).map((item) => `${item.quantity}× ${item.productName}`);
  const remaining = order.items.length - names.length;
  return remaining > 0 ? `${names.join(", ")} e mais ${remaining}` : names.join(", ");
}

export function OrderKanbanView({
  initialOrders,
  units,
  referenceTime,
  initialUnitId,
}: OrderKanbanViewProps) {
  const { unitId, selectUnit: setUnitId } = useAdminUnitFilter({ initialUnitId, units });
  const adminUnitId = unitId === "ALL" ? "all" : unitId;
  const [statusOverrides, setStatusOverrides] = useState<Readonly<Record<string, OrderStatus>>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const rows = useMemo(
    () =>
      initialOrders
        .filter((order) => unitId === "ALL" || order.unitId === unitId)
        .map((order) => ({ order, status: statusOverrides[order.id] ?? order.status })),
    [initialOrders, statusOverrides, unitId],
  );

  function advance(order: Order, currentStatus: OrderStatus) {
    const nextStatus = getNextOrderStatus(currentStatus, order.fulfillmentType);
    if (!nextStatus) return;
    setStatusOverrides((current) => ({ ...current, [order.id]: nextStatus }));
    setFeedback(
      `Pedido ${order.number} avançou para “${ORDER_STATUS_LABELS[nextStatus]}” somente neste quadro.`,
    );
  }

  return (
    <AdminPage
      eyebrow="Operação"
      title="Kanban de pedidos"
      description="Acompanhe as seis etapas do fluxo e avance os pedidos sem arrastar cartões."
      actions={
        <>
          <label className="grid gap-1 text-xs font-semibold text-admin-muted">
            Unidade
            <select
              className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm text-admin-text"
              value={unitId}
              onChange={(event) => setUnitId(event.currentTarget.value)}
            >
              <option value="ALL">Todas as unidades</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>{unit.name}</option>
              ))}
            </select>
          </label>
          <Button href={withAdminUnit("/admin/pedidos", adminUnitId)}>Ver tabela</Button>
          <Button href={withAdminUnit("/admin/cozinha", adminUnitId)} variant="primary">Abrir cozinha</Button>
        </>
      }
      metrics={[
        { label: "No fluxo", value: formatNumber(rows.length) },
        { label: "Novos", value: formatNumber(rows.filter(({ status }) => columns[0].statuses.includes(status)).length), tone: "warning" },
        { label: "Em preparação", value: formatNumber(rows.filter(({ status }) => status === "PREPARING").length), tone: "warning" },
        { label: "Atrasados", value: formatNumber(rows.filter(({ order, status }) => isOrderDelayed(order, referenceTime, status)).length), tone: "danger" },
      ]}
    >
      <DemoDataNotice>
        O avanço de status é local e se perde ao recarregar. Drag and drop não foi adicionado para evitar dependência desnecessária.
      </DemoDataNotice>

      {feedback ? (
        <div className="rounded-lg border border-info/30 bg-info/10 px-4 py-3 text-sm text-info" role="status">
          {feedback}
        </div>
      ) : null}

      <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Fluxo de pedidos em seis colunas">
        {columns.map((column) => {
          const columnRows = rows.filter(({ status }) => column.statuses.includes(status));

          return (
            <section key={column.id} className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface-muted" aria-labelledby={`kanban-${column.id}`}>
              <header className="relative border-b border-admin-border bg-admin-surface p-4">
                <span className={`absolute inset-y-0 left-0 w-1 ${column.accent}`} aria-hidden="true" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 id={`kanban-${column.id}`} className="font-bold text-admin-text">{column.label}</h2>
                    <p className="mt-1 text-xs leading-5 text-admin-muted">{column.description}</p>
                  </div>
                  <span className="grid min-h-8 min-w-8 place-items-center rounded-full bg-admin-surface-muted px-2 text-sm font-bold text-admin-text" aria-label={`${columnRows.length} pedidos`}>
                    {formatNumber(columnRows.length)}
                  </span>
                </div>
              </header>

              {columnRows.length > 0 ? (
                <ol className="space-y-3 p-3">
                  {columnRows.map(({ order, status }) => {
                    const nextStatus = getNextOrderStatus(status, order.fulfillmentType);
                    const delayed = isOrderDelayed(order, referenceTime, status);

                    return (
                      <li key={order.id} className={`rounded-xl border bg-admin-surface p-4 ${delayed ? "border-danger/30" : "border-admin-border"}`}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link href={withAdminUnit(`/admin/pedidos/${encodeURIComponent(order.id)}`, adminUnitId)} className="font-bold text-admin-text underline-offset-4 hover:underline">
                              Pedido {order.number}
                            </Link>
                            <p className="mt-1 text-xs font-semibold text-admin-muted">
                              Há {formatElapsed(order.createdAt, referenceTime)}
                            </p>
                          </div>
                          <OrderStatusBadge status={status} />
                        </div>

                        {delayed ? (
                          <p className="mt-3 rounded-md bg-danger/10 px-2 py-1 text-xs font-bold text-danger">
                            Atrasado em relação à previsão
                          </p>
                        ) : null}

                        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                          <div><dt className="text-xs text-admin-muted">Cliente</dt><dd className="mt-0.5 font-semibold text-admin-text">{order.customer.name}</dd></div>
                          <div><dt className="text-xs text-admin-muted">Tipo</dt><dd className="mt-0.5 text-admin-text">{FULFILLMENT_LABELS[order.fulfillmentType]}</dd></div>
                          <div><dt className="text-xs text-admin-muted">Total</dt><dd className="mt-0.5 font-bold text-admin-text">{formatCurrency(order.totals.total)}</dd></div>
                          <div><dt className="text-xs text-admin-muted">Pagamento</dt><dd className="mt-0.5 text-admin-text">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</dd></div>
                        </dl>

                        <div className="mt-3 rounded-lg bg-admin-surface-muted p-3 text-sm text-admin-text">
                          <strong>Itens:</strong> {summarizeItems(order) || "Sem itens"}
                        </div>

                        {order.notes || order.items.some((item) => item.notes) ? (
                          <div className="mt-3 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">
                            <strong>Observação importante:</strong> {order.notes ?? order.items.find((item) => item.notes)?.notes}
                          </div>
                        ) : null}

                        <div className="mt-4 grid gap-2 sm:grid-cols-2">
                          <Button href={withAdminUnit(`/admin/pedidos/${encodeURIComponent(order.id)}`, adminUnitId)} size="sm">Detalhes</Button>
                          {nextStatus ? (
                            <Button size="sm" variant="primary" onClick={() => advance(order, status)}>
                              Avançar para {ORDER_STATUS_LABELS[nextStatus]}
                            </Button>
                          ) : (
                            <Button size="sm" disabled>Fluxo concluído</Button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="p-8 text-center text-sm text-admin-muted">Nenhum pedido nesta etapa.</p>
              )}
            </section>
          );
        })}
      </div>
    </AdminPage>
  );
}
