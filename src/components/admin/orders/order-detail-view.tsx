"use client";

import Link from "next/link";
import { useState } from "react";
import { AdminPage, AdminSection, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { Button } from "@/components/admin/ui/button";
import { Modal } from "@/components/admin/ui/modal";
import { StatusBadge } from "@/components/admin/ui/status-badge";
import type {
  AuditLog,
  Delivery,
  Order,
  OrderStatus,
  OrderStatusHistoryEntry,
  Payment,
  StoreUnit,
} from "@/features/admin/types";
import {
  DELIVERY_STATUS_LABELS,
  FULFILLMENT_LABELS,
  ORDER_ORIGIN_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from "@/features/admin/utils/format";
import { OrderItemsDetail } from "./order-items-detail";
import { isTerminalOrderStatus, OrderStatusBadge } from "./order-status-badge";

export interface OrderDetailViewProps {
  readonly order: Order;
  readonly unit: StoreUnit | null;
  readonly payment: Payment | null;
  readonly refundedAmount?: number;
  readonly delivery: Delivery | null;
  readonly auditLogs: ReadonlyArray<AuditLog>;
  readonly referenceTime: string;
}

type NoteEditor = "ORDER" | "INTERNAL" | null;

function DetailList({
  rows,
}: {
  readonly rows: ReadonlyArray<{ label: string; value: React.ReactNode }>;
}) {
  return (
    <dl className="divide-y divide-admin-border text-sm">
      {rows.map((row) => (
        <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
          <dt className="font-medium text-admin-muted">{row.label}</dt>
          <dd className="min-w-0 text-admin-text">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function addressText(order: Order) {
  const address = order.deliveryAddress;
  if (!address) return "Retirada no balcão";
  return `${address.street}, ${address.number}${address.complement ? `, ${address.complement}` : ""} — ${address.neighborhood}, ${address.city}/${address.state} — CEP ${address.postalCode}`;
}

export function OrderDetailView({
  order,
  unit,
  payment,
  refundedAmount = 0,
  delivery,
  auditLogs,
  referenceTime,
}: OrderDetailViewProps) {
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [history, setHistory] = useState<ReadonlyArray<OrderStatusHistoryEntry>>(order.statusHistory);
  const [orderNotes, setOrderNotes] = useState(order.notes ?? "");
  const [internalNotes, setInternalNotes] = useState(order.internalNotes ?? "");
  const [cancellationReason, setCancellationReason] = useState(order.cancellationReason ?? "");
  const [cancelDraft, setCancelDraft] = useState("");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [noteEditor, setNoteEditor] = useState<NoteEditor>(null);
  const [noteDraft, setNoteDraft] = useState("");
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundRequested, setRefundRequested] = useState(false);
  const maximumRefund = Math.max(0, (payment?.amount ?? order.totals.total) - refundedAmount);
  const [refundAmount, setRefundAmount] = useState(String(maximumRefund));
  const [refundReason, setRefundReason] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  function applyStatus(nextStatus: OrderStatus, note?: string) {
    if (nextStatus === status) return;
    const previousStatus = status;
    setStatus(nextStatus);
    setHistory((current) => [
      ...current,
      {
        id: `demo-history-${current.length + 1}`,
        fromStatus: previousStatus,
        toStatus: nextStatus,
        changedAt: referenceTime,
        changedByName: "Proprietário (demonstração)",
        note,
      },
    ]);
    setFeedback(
      `Status alterado localmente para “${ORDER_STATUS_LABELS[nextStatus]}”. Nada foi persistido.`,
    );
  }

  function openNoteEditor(editor: Exclude<NoteEditor, null>) {
    setNoteEditor(editor);
    setNoteDraft(editor === "ORDER" ? orderNotes : internalNotes);
  }

  function saveNote() {
    if (noteEditor === "ORDER") setOrderNotes(noteDraft.trim());
    if (noteEditor === "INTERNAL") setInternalNotes(noteDraft.trim());
    setFeedback(
      noteEditor === "ORDER"
        ? "Observação atualizada somente nesta tela."
        : "Nota interna atualizada somente nesta tela.",
    );
    setNoteEditor(null);
  }

  function confirmCancellation() {
    const reason = cancelDraft.trim();
    if (reason.length < 3) return;
    setCancellationReason(reason);
    applyStatus("CANCELED", `Cancelamento: ${reason}`);
    setCancelOpen(false);
    setCancelDraft("");
  }

  const canCancel = !isTerminalOrderStatus(status);
  const canRefund =
    !refundRequested &&
    maximumRefund > 0 &&
    (payment?.status === "PAID" || payment?.status === "PARTIALLY_REFUNDED");
  const parsedRefundAmount = Number(refundAmount.replace(",", "."));
  const refundAmountError = !Number.isFinite(parsedRefundAmount) || parsedRefundAmount <= 0
    ? "Informe um valor maior que zero."
    : parsedRefundAmount > maximumRefund ? `O saldo disponível é ${formatCurrency(maximumRefund)}.` : "";
  const refundReasonError = refundReason.length > 0 && refundReason.trim().length < 3 ? "Informe ao menos 3 caracteres." : "";
  const validRefund = !refundAmountError && refundReason.trim().length >= 3;

  function confirmRefund() {
    if (!validRefund) return;
    setRefundRequested(true);
    setRefundOpen(false);
    setFeedback(`Solicitação local de estorno de ${formatCurrency(parsedRefundAmount)} registrada com motivo. Nenhum provedor foi acionado.`);
  }

  return (
    <AdminPage
      eyebrow="Pedido"
      title={`Pedido ${order.number}`}
      description="Detalhes completos da venda, preparo, pagamento e alterações operacionais."
      actions={
        <>
          <Button href="/admin/pedidos">Voltar à lista</Button>
          <Button href="/admin/pedidos/kanban">Abrir kanban</Button>
          <Button onClick={() => window.print()}>Imprimir</Button>
        </>
      }
      metrics={[
        { label: "Status atual", value: ORDER_STATUS_LABELS[status], tone: status === "CANCELED" ? "danger" : status === "COMPLETED" ? "success" : "neutral" },
        { label: "Total", value: formatCurrency(order.totals.total), tone: "success" },
        { label: "Itens", value: formatNumber(order.items.reduce((sum, item) => sum + item.quantity, 0)) },
        { label: "Pagamento", value: PAYMENT_STATUS_LABELS[payment?.status ?? order.paymentStatus], tone: payment?.status === "FAILED" ? "danger" : payment?.status === "PAID" ? "success" : "warning" },
      ]}
    >
      <DemoDataNotice>
        Modo demonstração: ações, notas, cancelamento e estorno alteram apenas o estado desta página.
      </DemoDataNotice>

      {feedback ? (
        <div className="rounded-lg border border-info/30 bg-info/10 px-4 py-3 text-sm text-info" role="status">
          {feedback}
        </div>
      ) : null}

      <AdminSection
        title="Ações operacionais"
        description="A disponibilidade acompanha o status atual do pedido."
      >
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" disabled={status !== "PENDING_CONFIRMATION"} onClick={() => applyStatus("CONFIRMED")}>Confirmar pedido</Button>
          <Button variant="primary" disabled={status !== "CONFIRMED"} onClick={() => applyStatus("PREPARING")}>Iniciar preparação</Button>
          <Button variant="primary" disabled={status !== "PREPARING"} onClick={() => applyStatus("READY")}>Marcar como pronto</Button>
          <Button variant="primary" disabled={status !== "READY" || order.fulfillmentType !== "DELIVERY"} onClick={() => applyStatus("OUT_FOR_DELIVERY")}>Despachar entrega</Button>
          <Button variant="primary" disabled={status !== "READY" && status !== "OUT_FOR_DELIVERY"} onClick={() => applyStatus("COMPLETED")}>Concluir</Button>
          <Button variant="danger" disabled={!canCancel} onClick={() => setCancelOpen(true)}>Cancelar</Button>
          <Button onClick={() => { setFeedback("Cópia demonstrativa preparada. Um novo pedido não foi persistido."); }}>Duplicar</Button>
          <Button onClick={() => openNoteEditor("ORDER")}>Editar observação</Button>
          <Button onClick={() => openNoteEditor("INTERNAL")}>Adicionar nota interna</Button>
          <Button onClick={() => setFeedback("Reenvio de notificação simulado; nenhuma mensagem externa foi enviada.")}>Reenviar notificação</Button>
          <Button variant="danger" disabled={!canRefund} onClick={() => setRefundOpen(true)}>{refundRequested ? "Estorno solicitado" : "Solicitar estorno"}</Button>
        </div>
      </AdminSection>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(20rem,0.65fr)]">
        <div className="space-y-6">
          <AdminSection title="Itens do pedido" description="Tamanhos, sabores, frações, opções e remoções.">
            <OrderItemsDetail items={order.items} />
          </AdminSection>

          <AdminSection title="Cliente e recebimento">
            <DetailList
              rows={[
                { label: "Cliente", value: order.customer.name },
                { label: "Telefone", value: <a className="font-semibold underline decoration-primary underline-offset-4" href={`tel:${order.customer.phone}`}>{order.customer.phone}</a> },
                { label: "E-mail", value: order.customer.email ? <a className="underline decoration-primary underline-offset-4" href={`mailto:${order.customer.email}`}>{order.customer.email}</a> : "Não informado" },
                { label: "Recebimento", value: FULFILLMENT_LABELS[order.fulfillmentType] },
                { label: "Endereço", value: addressText(order) },
                { label: "Ponto de referência", value: order.deliveryAddress?.reference ?? "Não informado" },
                { label: "Horário de retirada", value: order.pickupTime ? formatDateTime(order.pickupTime) : "Não se aplica" },
              ]}
            />
          </AdminSection>

          <AdminSection title="Histórico de status" description="Alterações locais são identificadas como demonstração.">
            <ol className="relative space-y-4 border-l border-admin-border pl-5">
              {history.slice().reverse().map((entry) => (
                <li key={entry.id} className="relative">
                  <span className="absolute -left-[1.47rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-admin-surface" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-2"><OrderStatusBadge status={entry.toStatus} /><time className="text-xs text-admin-muted" dateTime={entry.changedAt}>{formatDateTime(entry.changedAt)}</time></div>
                  <p className="mt-1 text-sm text-admin-text">Responsável: <strong>{entry.changedByName}</strong></p>
                  {entry.note ? <p className="mt-1 text-sm text-admin-muted">{entry.note}</p> : null}
                </li>
              ))}
            </ol>
          </AdminSection>

          <AdminSection title="Logs relacionados" description="Registros demonstrativos são somente leitura.">
            {auditLogs.length > 0 ? (
              <ul className="space-y-3">
                {auditLogs.map((log) => (
                  <li key={log.id} className="rounded-lg border border-admin-border p-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2"><strong>{log.action}</strong><time className="text-xs text-admin-muted" dateTime={log.occurredAt}>{formatDateTime(log.occurredAt)}</time></div>
                    <p className="mt-1 text-admin-muted">{log.description}</p>
                    <p className="mt-1 text-xs text-admin-muted">Usuário: {log.employeeName}{log.ipAddress ? ` · IP ${log.ipAddress}` : ""}</p>
                    {log.before || log.after ? (
                      <details className="mt-2"><summary className="min-h-10 cursor-pointer py-2 font-semibold">Ver dados anteriores e posteriores</summary><div className="grid gap-2 md:grid-cols-2"><pre className="overflow-auto rounded bg-admin-surface-muted p-2 text-xs">{JSON.stringify(log.before ?? {}, null, 2)}</pre><pre className="overflow-auto rounded bg-admin-surface-muted p-2 text-xs">{JSON.stringify(log.after ?? {}, null, 2)}</pre></div></details>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-lg bg-admin-surface-muted p-4 text-sm text-admin-muted">Nenhum log de auditoria relacionado a este pedido.</p>
            )}
          </AdminSection>
        </div>

        <aside className="space-y-6">
          <AdminSection title="Dados do pedido">
            <DetailList rows={[
              { label: "Número", value: order.number },
              { label: "Status", value: <OrderStatusBadge status={status} /> },
              { label: "Origem", value: ORDER_ORIGIN_LABELS[order.origin] },
              { label: "Unidade", value: unit?.name ?? order.unitId },
              { label: "Criado em", value: formatDateTime(order.createdAt) },
              { label: "Atualizado em", value: formatDateTime(order.updatedAt) },
              { label: "Prometido para", value: order.promisedAt ? formatDateTime(order.promisedAt) : "Não informado" },
              { label: "Cupom", value: order.couponCode ?? "Nenhum" },
              { label: "Etiquetas", value: order.tags.length > 0 ? order.tags.join(", ") : "Nenhuma" },
            ]} />
          </AdminSection>

          <AdminSection title="Valores">
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-admin-muted">Subtotal</dt><dd>{formatCurrency(order.totals.subtotal)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-admin-muted">Desconto</dt><dd className="text-success">− {formatCurrency(order.totals.discount)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-admin-muted">Taxa de entrega</dt><dd>{formatCurrency(order.totals.deliveryFee)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-admin-muted">Taxa de serviço</dt><dd>{formatCurrency(order.totals.serviceFee)}</dd></div>
              <div className="flex justify-between gap-4 border-t border-admin-border pt-3 text-base font-bold"><dt>Total</dt><dd>{formatCurrency(order.totals.total)}</dd></div>
            </dl>
          </AdminSection>

          <AdminSection title="Pagamento">
            <DetailList rows={[
              { label: "Forma", value: PAYMENT_METHOD_LABELS[order.paymentMethod] },
              { label: "Situação", value: <StatusBadge tone={(payment?.status ?? order.paymentStatus) === "PAID" ? "success" : (payment?.status ?? order.paymentStatus) === "FAILED" ? "danger" : "warning"}>{PAYMENT_STATUS_LABELS[payment?.status ?? order.paymentStatus]}</StatusBadge> },
              { label: "Provedor", value: payment?.provider ?? "Pagamento no atendimento" },
              { label: "Identificador", value: payment?.externalId ?? "Não informado" },
              { label: "Pago em", value: payment?.paidAt ? formatDateTime(payment.paidAt) : "Ainda não pago" },
              { label: "Estornos reservados", value: formatCurrency(refundedAmount) },
              { label: "Saldo estornável", value: formatCurrency(maximumRefund) },
              { label: "Estorno", value: refundRequested ? <StatusBadge tone="warning">Solicitado localmente</StatusBadge> : "Não solicitado" },
            ]} />
          </AdminSection>

          <AdminSection title="Observações">
            <div className="space-y-3 text-sm">
              <div className="rounded-lg bg-admin-surface-muted p-3"><strong>Do pedido</strong><p className="mt-1 whitespace-pre-wrap text-admin-muted">{orderNotes || "Nenhuma observação."}</p></div>
              <div className="rounded-lg bg-admin-surface-muted p-3"><strong>Nota interna</strong><p className="mt-1 whitespace-pre-wrap text-admin-muted">{internalNotes || "Nenhuma nota interna."}</p></div>
              {status === "CANCELED" ? <div className="rounded-lg border border-danger/30 bg-danger/10 p-3 text-danger"><strong>Motivo do cancelamento</strong><p className="mt-1">{cancellationReason || "Não informado"}</p></div> : null}
            </div>
          </AdminSection>

          <AdminSection title="Entrega vinculada">
            {delivery ? (
              <DetailList rows={[
                { label: "Código", value: <Link href={`/admin/entregas/${encodeURIComponent(delivery.id)}`} className="font-semibold underline decoration-primary underline-offset-4">{delivery.id}</Link> },
                { label: "Status", value: DELIVERY_STATUS_LABELS[delivery.status] },
                { label: "Entregador", value: delivery.driver?.name ?? "Não atribuído" },
                { label: "Previsão", value: formatDateTime(delivery.expectedAt) },
                { label: "Saída", value: delivery.departedAt ? formatDateTime(delivery.departedAt) : "Ainda não saiu" },
              ]} />
            ) : (
              <p className="text-sm text-admin-muted">Nenhuma entrega vinculada a este pedido.</p>
            )}
          </AdminSection>

          <AdminSection title="Comprovantes">
            <p className="text-sm leading-6 text-admin-muted">Nenhum comprovante disponível no modo demonstração. O painel está preparado para receber documentos do provedor futuramente.</p>
          </AdminSection>
        </aside>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={`Cancelar pedido ${order.number}`}
        description="Esta ação é destrutiva e exige um motivo. No modo demonstração, a alteração será apenas local."
        size="sm"
        footer={<><Button onClick={() => setCancelOpen(false)}>Manter pedido</Button><Button variant="danger" disabled={cancelDraft.trim().length < 3} onClick={confirmCancellation}>Confirmar cancelamento</Button></>}
      >
        <label className="grid gap-2 text-sm font-semibold text-admin-text">
          Motivo do cancelamento
          <textarea className="min-h-28 rounded-lg border border-admin-border p-3 font-normal outline-none focus:border-primary" value={cancelDraft} onChange={(event) => setCancelDraft(event.currentTarget.value)} placeholder="Descreva o motivo para registrar no histórico" />
        </label>
        <p className="mt-2 text-xs text-admin-muted">Mínimo de 3 caracteres.</p>
      </Modal>

      <Modal
        open={noteEditor !== null}
        onClose={() => setNoteEditor(null)}
        title={noteEditor === "ORDER" ? "Editar observação" : "Editar nota interna"}
        description="A edição permanecerá somente nesta página demonstrativa."
        footer={<><Button onClick={() => setNoteEditor(null)}>Cancelar</Button><Button variant="primary" onClick={saveNote}>Salvar localmente</Button></>}
      >
        <label className="grid gap-2 text-sm font-semibold text-admin-text">
          {noteEditor === "ORDER" ? "Observação do pedido" : "Nota visível somente à equipe"}
          <textarea className="min-h-32 rounded-lg border border-admin-border p-3 font-normal outline-none focus:border-primary" value={noteDraft} onChange={(event) => setNoteDraft(event.currentTarget.value)} />
        </label>
      </Modal>

      <Modal
        open={refundOpen}
        onClose={() => setRefundOpen(false)}
        title="Solicitar estorno"
        description={`Informe valor e motivo. O máximo permitido é ${formatCurrency(maximumRefund)}; nenhuma transação real será realizada.`}
        size="sm"
        footer={<><Button onClick={() => setRefundOpen(false)}>Cancelar</Button><Button variant="danger" disabled={!validRefund} onClick={confirmRefund}>Confirmar estorno local</Button></>}
      >
        <div className="grid gap-4">
          <label className="grid gap-2 text-sm font-semibold text-admin-text">Valor do estorno<input aria-describedby="refund-amount-help" aria-invalid={Boolean(refundAmountError)} type="number" min="0.01" max={maximumRefund} step="0.01" inputMode="decimal" value={refundAmount} onChange={(event) => setRefundAmount(event.currentTarget.value)} className="min-h-11 rounded-lg border border-admin-border px-3 font-normal" /><span className={refundAmountError ? "text-xs font-normal text-danger" : "text-xs font-normal text-admin-muted"} id="refund-amount-help">{refundAmountError || `Saldo disponível: ${formatCurrency(maximumRefund)}.`}</span></label>
          <label className="grid gap-2 text-sm font-semibold text-admin-text">Motivo<textarea aria-describedby="refund-reason-help" aria-invalid={Boolean(refundReasonError)} value={refundReason} onChange={(event) => setRefundReason(event.currentTarget.value)} className="min-h-28 rounded-lg border border-admin-border p-3 font-normal" placeholder="Descreva o motivo do estorno" /><span className={refundReasonError ? "text-xs font-normal text-danger" : "text-xs font-normal text-admin-muted"} id="refund-reason-help">{refundReasonError || "Mínimo de 3 caracteres."}</span></label>
          <p className="text-xs text-admin-muted">O fluxo real também exigirá permissão e validação no servidor.</p>
        </div>
      </Modal>
    </AdminPage>
  );
}
