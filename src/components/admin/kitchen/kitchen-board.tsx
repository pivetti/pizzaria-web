"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { OrderItemsDetail } from "@/components/admin/orders/order-items-detail";
import {
  getPreviousKitchenStatus,
  isOrderDelayed,
} from "@/components/admin/orders/order-status-badge";
import { Button } from "@/components/admin/ui/button";
import { useAdminUnitFilter } from "@/components/admin/layout/use-admin-unit-filter";
import { ConfirmDialog } from "@/components/admin/ui/modal";
import { withAdminUnit } from "@/features/admin/utils/admin-unit";
import type {
  Order,
  OrderStatus,
  ProductType,
  StoreUnit,
} from "@/features/admin/types";
import {
  FULFILLMENT_LABELS,
  ORDER_STATUS_LABELS,
  PRODUCT_TYPE_LABELS,
  formatDateTime,
  formatElapsed,
  formatNumber,
  formatTime,
} from "@/features/admin/utils/format";

export interface KitchenBoardProps {
  readonly initialOrders: ReadonlyArray<Order>;
  readonly units: ReadonlyArray<StoreUnit>;
  readonly referenceTime?: string;
  readonly initialUnitId?: string;
}

type KitchenAreaFilter = ProductType | "ALL";

interface ReversalRequest {
  readonly order: Order;
  readonly currentStatus: OrderStatus;
  readonly previousStatus: OrderStatus;
}

const kitchenColumns: ReadonlyArray<{
  status: "CONFIRMED" | "PREPARING" | "READY";
  label: string;
  description: string;
  accent: string;
}> = [
  {
    status: "CONFIRMED",
    label: "Confirmados",
    description: "Aguardando início do preparo",
    accent: "bg-info",
  },
  {
    status: "PREPARING",
    label: "Em preparação",
    description: "Produção em andamento",
    accent: "bg-primary",
  },
  {
    status: "READY",
    label: "Prontos",
    description: "Aguardando retirada ou despacho",
    accent: "bg-success",
  },
];

const defaultReferenceTime = "2026-07-25T15:00:00-03:00";

export function KitchenBoard({
  initialOrders,
  units,
  referenceTime = defaultReferenceTime,
  initialUnitId,
}: KitchenBoardProps) {
  const boardRef = useRef<HTMLDivElement>(null);
  const { unitId, selectUnit: setUnitId } = useAdminUnitFilter({ initialUnitId, units });
  const adminUnitId = unitId === "ALL" ? "all" : unitId;
  const [area, setArea] = useState<KitchenAreaFilter>("ALL");
  const [statusOverrides, setStatusOverrides] = useState<Readonly<Record<string, OrderStatus>>>({});
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [reversal, setReversal] = useState<ReversalRequest | null>(null);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(document.fullscreenElement === boardRef.current);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const availableAreas = useMemo(
    () =>
      Array.from(
        new Set(
          initialOrders.flatMap((order) => order.items.map((item) => item.productType)),
        ),
      ).sort((left, right) =>
        PRODUCT_TYPE_LABELS[left].localeCompare(PRODUCT_TYPE_LABELS[right], "pt-BR"),
      ),
    [initialOrders],
  );

  const rows = useMemo(
    () =>
      initialOrders
        .filter((order) => unitId === "ALL" || order.unitId === unitId)
        .filter(
          (order) =>
            area === "ALL" || order.items.some((item) => item.productType === area),
        )
        .map((order) => ({ order, status: statusOverrides[order.id] ?? order.status })),
    [area, initialOrders, statusOverrides, unitId],
  );

  function updateStatus(order: Order, status: OrderStatus) {
    setStatusOverrides((current) => ({ ...current, [order.id]: status }));
    setFeedback(
      `Pedido ${order.number} alterado para “${ORDER_STATUS_LABELS[status]}” somente nesta tela.`,
    );
  }

  function requestReversal(order: Order, currentStatus: OrderStatus) {
    const previousStatus = getPreviousKitchenStatus(currentStatus);
    if (!previousStatus) return;
    setReversal({ order, currentStatus, previousStatus });
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (boardRef.current) {
        await boardRef.current.requestFullscreen();
      }
    } catch {
      setFeedback("O navegador não permitiu abrir a tela cheia.");
    }
  }

  return (
    <AdminPage
      eyebrow="Operação"
      title="Cozinha"
      description="Tela de produção com alto contraste, tempos visíveis e somente as informações necessárias para o preparo."
      actions={
        <>
          <Button href={withAdminUnit("/admin/pedidos/kanban", adminUnitId)}>Kanban de pedidos</Button>
          <Button href={withAdminUnit("/admin/pedidos", adminUnitId)}>Lista de pedidos</Button>
        </>
      }
      metrics={[
        { label: "Confirmados", value: formatNumber(rows.filter(({ status }) => status === "CONFIRMED").length) },
        { label: "Em preparação", value: formatNumber(rows.filter(({ status }) => status === "PREPARING").length), tone: "warning" },
        { label: "Prontos", value: formatNumber(rows.filter(({ status }) => status === "READY").length), tone: "success" },
        { label: "Atrasados", value: formatNumber(rows.filter(({ order, status }) => isOrderDelayed(order, referenceTime, status)).length), tone: "danger" },
      ]}
    >
      <DemoDataNotice>
        A tela usa uma referência temporal fixa e não atualiza sozinha. Alterações de status não são persistidas.
      </DemoDataNotice>

      <div
        ref={boardRef}
        className="min-h-[36rem] overflow-y-auto rounded-xl bg-admin-bg p-4 text-admin-text shadow-sm sm:p-5 fullscreen:min-h-screen fullscreen:rounded-none"
      >
        <header className="flex flex-col gap-4 border-b border-admin-border pb-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-primary">Painel de produção</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight">Fila da cozinha</h2>
            <p className="mt-2 text-sm text-admin-muted">
              Referência: {formatDateTime(referenceTime)} · atualização manual
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(12rem,1fr)_minmax(12rem,1fr)_auto]">
            <label className="grid gap-1 text-xs font-bold text-admin-muted">
              Unidade
              <select
                className="min-h-12 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm text-admin-text outline-none focus:border-primary"
                value={unitId}
                onChange={(event) => setUnitId(event.currentTarget.value)}
              >
                <option value="ALL">Todas as unidades</option>
                {units.map((unit) => <option key={unit.id} value={unit.id}>{unit.name}</option>)}
              </select>
            </label>
            <label className="grid gap-1 text-xs font-bold text-admin-muted">
              Área de preparo
              <select
                className="min-h-12 rounded-lg border border-admin-border bg-admin-surface px-3 text-sm text-admin-text outline-none focus:border-primary"
                value={area}
                onChange={(event) => setArea(event.currentTarget.value as KitchenAreaFilter)}
              >
                <option value="ALL">Todas as áreas</option>
                {availableAreas.map((productType) => (
                  <option key={productType} value={productType}>{PRODUCT_TYPE_LABELS[productType]}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="min-h-12 rounded-lg border border-primary bg-primary px-4 text-sm font-black text-primary-foreground hover:bg-primary-hover sm:col-span-2 xl:col-span-1"
              onClick={() => { void toggleFullscreen(); }}
            >
              {isFullscreen ? "Sair da tela cheia" : "Abrir em tela cheia"}
            </button>
          </div>
        </header>

        {feedback ? (
          <div className="mt-4 rounded-lg border border-info/30 bg-info/10 px-4 py-3 text-sm text-info" role="status">
            {feedback}
          </div>
        ) : null}

        <div className="mt-5 grid items-start gap-4 xl:grid-cols-3">
          {kitchenColumns.map((column) => {
            const columnRows = rows.filter(({ status }) => status === column.status);

            return (
              <section key={column.status} className="overflow-hidden rounded-xl border border-admin-border bg-admin-surface-muted" aria-labelledby={`kitchen-${column.status}`}>
                <header className="relative border-b border-admin-border bg-admin-surface p-4">
                  <span className={`absolute inset-y-0 left-0 w-1.5 ${column.accent}`} aria-hidden="true" />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 id={`kitchen-${column.status}`} className="text-lg font-black">{column.label}</h3>
                      <p className="mt-1 text-sm text-admin-muted">{column.description}</p>
                    </div>
                    <span className="grid min-h-9 min-w-9 place-items-center rounded-full bg-admin-surface-elevated px-2 font-black text-admin-text" aria-label={`${columnRows.length} pedidos`}>
                      {formatNumber(columnRows.length)}
                    </span>
                  </div>
                </header>

                {columnRows.length > 0 ? (
                  <ol className="space-y-4 p-3">
                    {columnRows.map(({ order, status }) => {
                      const delayed = isOrderDelayed(order, referenceTime, status);
                      return (
                        <li key={order.id} className={`rounded-xl border-2 bg-admin-surface-muted p-4 ${delayed ? "border-danger" : "border-admin-border"}`}>
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <Link href={withAdminUnit(`/admin/pedidos/${encodeURIComponent(order.id)}`, adminUnitId)} className="text-xl font-black underline-offset-4 hover:underline">
                                Pedido {order.number}
                              </Link>
                              <p className="mt-1 text-sm text-admin-muted">Criado às {formatTime(order.createdAt)}</p>
                            </div>
                            <div className={`rounded-lg px-3 py-2 text-right ${delayed ? "bg-danger text-admin-text" : "bg-primary text-primary-foreground"}`}>
                              <p className="text-xs font-bold uppercase">Tempo decorrido</p>
                              <p className="text-xl font-black tabular-nums">{formatElapsed(order.createdAt, referenceTime)}</p>
                            </div>
                          </div>

                          {delayed ? (
                            <p className="mt-3 rounded-lg bg-danger px-3 py-2 text-center text-sm font-black uppercase tracking-wide text-admin-text">
                              Pedido atrasado
                            </p>
                          ) : null}

                          <div className="mt-4 flex flex-wrap gap-2 text-sm font-bold">
                            <span className="rounded-full border border-admin-border bg-admin-surface-elevated px-3 py-1.5">{FULFILLMENT_LABELS[order.fulfillmentType]}</span>
                            <span className="rounded-full border border-admin-border bg-admin-surface-elevated px-3 py-1.5">{order.customer.name}</span>
                          </div>

                          <div className="mt-4">
                            <OrderItemsDetail items={order.items} highContrast />
                          </div>

                          {order.notes ? (
                            <div className="mt-4 rounded-lg border-2 border-warning/40 bg-warning/15 p-3 text-base font-bold text-warning">
                              Observação do pedido: {order.notes}
                            </div>
                          ) : null}

                          <div className="mt-4 grid gap-2 sm:grid-cols-2">
                            {status === "CONFIRMED" ? (
                              <button type="button" className="min-h-12 rounded-lg bg-primary px-4 font-black text-primary-foreground hover:bg-primary-hover sm:col-span-2" onClick={() => updateStatus(order, "PREPARING")}>Iniciar preparação</button>
                            ) : null}
                            {status === "PREPARING" ? (
                              <button type="button" className="min-h-12 rounded-lg bg-success px-4 font-black text-admin-bg hover:brightness-110" onClick={() => updateStatus(order, "READY")}>Marcar como pronto</button>
                            ) : null}
                            {getPreviousKitchenStatus(status) ? (
                              <button type="button" className="min-h-12 rounded-lg border border-admin-border bg-transparent px-4 font-bold text-admin-text hover:bg-admin-surface" onClick={() => requestReversal(order, status)}>Voltar status</button>
                            ) : null}
                            {status === "READY" ? (
                              <Link href={withAdminUnit(`/admin/pedidos/${encodeURIComponent(order.id)}`, adminUnitId)} className="flex min-h-12 items-center justify-center rounded-lg bg-admin-surface-elevated px-4 font-black text-admin-text sm:col-span-2">Abrir pedido</Link>
                            ) : null}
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

        <ConfirmDialog
          open={reversal !== null}
          onClose={() => setReversal(null)}
          onConfirm={() => {
            if (!reversal) return;
            updateStatus(reversal.order, reversal.previousStatus);
            setReversal(null);
          }}
          title="Voltar status do pedido?"
          description={
            reversal
              ? `O pedido ${reversal.order.number} voltará de “${ORDER_STATUS_LABELS[reversal.currentStatus]}” para “${ORDER_STATUS_LABELS[reversal.previousStatus]}”. A alteração será apenas local.`
              : "Confirme a alteração de status."
          }
          confirmLabel="Confirmar retorno"
          tone="danger"
        />
      </div>
    </AdminPage>
  );
}
