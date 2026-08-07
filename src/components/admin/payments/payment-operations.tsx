"use client";

import { useMemo, useState } from "react";
import { AdminDataTable, type AdminColumn } from "@/components/admin/tables/admin-data-table";
import { Button, ConfirmDialog, Modal, StatusBadge, type StatusBadgeTone } from "@/components/admin/ui";
import type { Payment, PaymentMethod, PaymentStatus, Refund } from "@/features/admin/types";
import { formatCurrency, formatDateTime, getStatusLabel, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from "@/features/admin/utils/format";

export type PaymentOperationsMode = "overview" | "transactions" | "refunds";

interface PaymentOperationsProps {
  readonly payments: ReadonlyArray<Payment>;
  readonly refunds?: ReadonlyArray<Refund>;
  readonly mode?: PaymentOperationsMode;
}

type LocalPaymentAction = "MANUAL" | "RECONCILE";
type PendingAction = { readonly paymentId: string; readonly action: LocalPaymentAction };
type LocalRefundRequest = { readonly id: string; readonly paymentId: string; readonly orderNumber: string; readonly amount: number; readonly reason: string; readonly status: "REQUESTED" };

const paymentMethods: ReadonlyArray<PaymentMethod> = ["PIX", "CREDIT_CARD", "DEBIT_CARD", "CASH", "MEAL_VOUCHER", "BANK_TRANSFER", "OTHER"];
const paymentStatuses: ReadonlyArray<PaymentStatus> = ["PENDING", "PAID", "FAILED", "CANCELED", "REFUNDED", "PARTIALLY_REFUNDED"];

export function PaymentOperations({ payments: initialPayments, refunds = [], mode = "overview" }: PaymentOperationsProps) {
  const [payments, setPayments] = useState<ReadonlyArray<Payment>>(initialPayments);
  const [status, setStatus] = useState<PaymentStatus | "ALL">("ALL");
  const [method, setMethod] = useState<PaymentMethod | "ALL">("ALL");
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const [refundPaymentId, setRefundPaymentId] = useState<string | null>(null);
  const [localRefunds, setLocalRefunds] = useState<ReadonlyArray<LocalRefundRequest>>([]);
  const [feedback, setFeedback] = useState("");

  const reservedRefunds = useMemo(() => {
    const totals = new Map<string, number>();
    for (const refund of refunds) {
      if (refund.status === "FAILED" || refund.status === "CANCELED") continue;
      totals.set(refund.paymentId, (totals.get(refund.paymentId) ?? 0) + refund.amount);
    }
    return totals;
  }, [refunds]);

  function remainingRefund(payment: Payment) {
    const localReserved = localRefunds.filter((refund) => refund.paymentId === payment.id).reduce((total, refund) => total + refund.amount, 0);
    return Math.max(0, payment.amount - (reservedRefunds.get(payment.id) ?? 0) - localReserved);
  }

  const visiblePayments = useMemo(() => payments.filter((payment) => {
    if (mode === "refunds" && payment.status !== "PAID" && payment.status !== "PARTIALLY_REFUNDED") return false;
    if (status !== "ALL" && payment.status !== status) return false;
    if (method !== "ALL" && payment.method !== method) return false;
    return true;
  }), [method, mode, payments, status]);

  const columns: AdminColumn<Payment>[] = [
    { key: "order", header: "Pedido", sortValue: (payment) => payment.orderNumber, cell: (payment) => <div><strong>{payment.orderNumber}</strong><span className="block text-xs text-admin-muted">{payment.customerName}</span></div> },
    { key: "method", header: "Método", sortValue: (payment) => payment.method, cell: (payment) => <div>{getStatusLabel(PAYMENT_METHOD_LABELS, payment.method)}<span className="block text-xs text-admin-muted">{payment.provider}</span></div> },
    { key: "amount", header: "Valor", sortValue: (payment) => payment.amount, cell: (payment) => <strong>{formatCurrency(payment.amount)}</strong> },
    { key: "status", header: "Status", sortValue: (payment) => payment.status, cell: (payment) => <StatusBadge tone={paymentTone(payment.status)}>{getStatusLabel(PAYMENT_STATUS_LABELS, payment.status)}</StatusBadge> },
    { key: "identifier", header: "Identificador", sortValue: (payment) => payment.externalId ?? "", cell: (payment) => payment.externalId ? <button className="max-w-48 break-all rounded px-1 py-1 text-left text-xs font-semibold text-primary underline-offset-4 hover:bg-primary/10 hover:underline" onClick={() => { void copyIdentifier(payment.externalId ?? "", setFeedback); }} title="Copiar identificador" type="button">{payment.externalId}</button> : <span className="text-xs text-admin-muted">Pagamento manual</span> },
    { key: "date", header: "Criado em", sortValue: (payment) => payment.createdAt, cell: (payment) => formatDateTime(payment.createdAt) },
    { key: "actions", header: "Ações", cell: (payment) => <PaymentActions payment={payment} refundableAmount={remainingRefund(payment)} onLocalAction={(action) => setPendingAction({ paymentId: payment.id, action })} onRefund={() => setRefundPaymentId(payment.id)} /> },
  ];

  const actionPayment = pendingAction ? payments.find((payment) => payment.id === pendingAction.paymentId) : undefined;
  const refundPayment = refundPaymentId ? payments.find((payment) => payment.id === refundPaymentId) : undefined;
  const refundMaximum = refundPayment ? remainingRefund(refundPayment) : 0;

  function applyLocalPaymentAction() {
    if (!actionPayment || !pendingAction) return;
    const changedAt = new Date().toISOString();
    const actionLabel = pendingAction.action === "MANUAL" ? "Pagamento manual" : "Conciliação manual";
    setPayments((current) => current.map((payment) => payment.id === actionPayment.id ? {
      ...payment,
      status: "PAID",
      paidAt: payment.paidAt ?? changedAt,
      updatedAt: changedAt,
      history: [...payment.history, { status: "PAID", changedAt, changedByName: "Proprietário (demonstração)", note: `${actionLabel} aplicada somente no estado local.` }],
    } : payment));
    setPendingAction(null);
    setFeedback(`${actionLabel} de ${actionPayment.orderNumber} atualizada localmente. Nenhum gateway ou servidor foi acionado.`);
  }

  function requestRefund(amount: number, reason: string) {
    if (!refundPayment || amount > refundMaximum || refundMaximum <= 0) return;
    const request: LocalRefundRequest = { id: `${refundPayment.id}-local-${localRefunds.length + 1}`, paymentId: refundPayment.id, orderNumber: refundPayment.orderNumber, amount, reason, status: "REQUESTED" };
    setLocalRefunds((current) => [...current, request]);
    setRefundPaymentId(null);
    setFeedback(`Solicitação demonstrativa de ${formatCurrency(amount)} criada para ${refundPayment.orderNumber}. Nenhum estorno real foi enviado.`);
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-warning/30 bg-warning/10 px-4 py-3 text-sm leading-6 text-warning" role="note">
        Operações financeiras desta tela são simulações locais. Não há gateway conectado, validação de permissão real ou persistência. Nenhum dado completo de cartão é armazenado ou exibido.
      </div>
      {feedback && <div className="rounded-lg border border-success/30 bg-success/10 px-4 py-3 text-sm text-success" role="status">{feedback}</div>}

      <AdminDataTable
        caption={mode === "refunds" ? "Pagamentos elegíveis para solicitação demonstrativa de estorno" : mode === "transactions" ? "Operações sobre todas as transações" : "Operações financeiras"}
        columns={columns}
        rows={[...visiblePayments]}
        pageSize={mode === "overview" ? 6 : 8}
        searchPlaceholder="Buscar pedido, cliente ou identificador"
        searchText={(payment) => [payment.orderNumber, payment.customerName, payment.externalId ?? "", payment.provider].join(" ")}
        emptyTitle={mode === "refunds" ? "Nenhum pagamento elegível" : "Nenhuma transação encontrada"}
        emptyDescription="Ajuste os filtros ou a busca para consultar outros registros demonstrativos."
        toolbar={<><label className="text-sm font-semibold"><span className="sr-only">Filtrar por status</span><select className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3" value={status} onChange={(event) => setStatus(event.target.value as PaymentStatus | "ALL")}><option value="ALL">Todos os status</option>{paymentStatuses.map((item) => <option key={item} value={item}>{getStatusLabel(PAYMENT_STATUS_LABELS, item)}</option>)}</select></label><label className="text-sm font-semibold"><span className="sr-only">Filtrar por método</span><select className="min-h-11 rounded-lg border border-admin-border bg-admin-surface px-3" value={method} onChange={(event) => setMethod(event.target.value as PaymentMethod | "ALL")}><option value="ALL">Todos os métodos</option>{paymentMethods.map((item) => <option key={item} value={item}>{getStatusLabel(PAYMENT_METHOD_LABELS, item)}</option>)}</select></label></>}
        renderMobile={(payment) => <PaymentMobileCard payment={payment} refundableAmount={remainingRefund(payment)} onLocalAction={(action) => setPendingAction({ paymentId: payment.id, action })} onRefund={() => setRefundPaymentId(payment.id)} onFeedback={setFeedback} />}
      />

      {localRefunds.length > 0 && (
        <section className="rounded-xl border border-admin-border bg-admin-surface p-4" aria-live="polite">
          <h2 className="font-semibold text-admin-text">Solicitações criadas nesta sessão</h2>
          <p className="mt-1 text-sm text-admin-muted">Registros locais, não enviados a provedor.</p>
          <ul className="mt-4 space-y-3">{localRefunds.map((refund) => <li className="rounded-lg border border-admin-border p-3 text-sm" key={refund.id}><div className="flex flex-wrap justify-between gap-2"><strong>{refund.orderNumber}</strong><span className="font-semibold text-danger">{formatCurrency(refund.amount)}</span></div><p className="mt-1 text-admin-muted">{refund.reason}</p><small className="mt-1 block font-semibold text-primary">Solicitado · saldo reservado localmente</small></li>)}</ul>
        </section>
      )}

      {actionPayment && pendingAction && (
        <ConfirmDialog
          confirmLabel={pendingAction.action === "MANUAL" ? "Marcar como pago" : "Reconciliar localmente"}
          description={`${pendingAction.action === "MANUAL" ? "Marcar" : "Reconciliar"} ${actionPayment.orderNumber} como pago apenas nesta sessão? Esta ação não valida permissão e não envia dados a um gateway.`}
          onClose={() => setPendingAction(null)}
          onConfirm={applyLocalPaymentAction}
          open
          title={pendingAction.action === "MANUAL" ? "Pagamento manual" : "Conciliação manual"}
          tone="primary"
        />
      )}
      {refundPayment && refundMaximum > 0 ? <RefundRequestModal key={refundPayment.id} payment={refundPayment} maximumAmount={refundMaximum} onClose={() => setRefundPaymentId(null)} onConfirm={requestRefund} /> : null}
    </div>
  );
}

function PaymentActions({ payment, refundableAmount, onLocalAction, onRefund }: { readonly payment: Payment; readonly refundableAmount: number; readonly onLocalAction: (action: LocalPaymentAction) => void; readonly onRefund: () => void }) {
  const canSettle = payment.status === "PENDING" || payment.status === "FAILED";
  const canRefund = refundableAmount > 0 && (payment.status === "PAID" || payment.status === "PARTIALLY_REFUNDED");
  return <div className="flex flex-wrap gap-2">{canSettle && <Button size="sm" onClick={() => onLocalAction(payment.externalId ? "RECONCILE" : "MANUAL")}>{payment.externalId ? "Reconciliar" : "Marcar pago"}</Button>}{canRefund && <Button size="sm" variant="danger" onClick={onRefund}>Solicitar estorno</Button>}{!canSettle && !canRefund && <span className="text-xs text-admin-muted">Sem ação disponível</span>}</div>;
}

function PaymentMobileCard({ payment, refundableAmount, onLocalAction, onRefund, onFeedback }: { readonly payment: Payment; readonly refundableAmount: number; readonly onLocalAction: (action: LocalPaymentAction) => void; readonly onRefund: () => void; readonly onFeedback: (message: string) => void }) {
  return <div><div className="flex flex-wrap items-start justify-between gap-2"><div><strong>{payment.orderNumber}</strong><p className="mt-1 text-sm text-admin-muted">{payment.customerName}</p></div><StatusBadge tone={paymentTone(payment.status)}>{getStatusLabel(PAYMENT_STATUS_LABELS, payment.status)}</StatusBadge></div><dl className="mt-4 grid gap-2 text-sm"><Row label="Valor" value={formatCurrency(payment.amount)} /><Row label="Saldo estornável" value={formatCurrency(refundableAmount)} /><Row label="Método" value={getStatusLabel(PAYMENT_METHOD_LABELS, payment.method)} /><Row label="Provedor" value={payment.provider} /><Row label="Criado" value={formatDateTime(payment.createdAt)} /></dl>{payment.externalId && <button className="mt-3 break-all text-left text-xs font-semibold text-primary hover:underline" onClick={() => { void copyIdentifier(payment.externalId ?? "", onFeedback); }} type="button">Copiar {payment.externalId}</button>}<div className="mt-4 border-t border-admin-border pt-3"><PaymentActions payment={payment} refundableAmount={refundableAmount} onLocalAction={onLocalAction} onRefund={onRefund} /></div></div>;
}

function RefundRequestModal({ payment, maximumAmount, onClose, onConfirm }: { readonly payment: Payment; readonly maximumAmount: number; readonly onClose: () => void; readonly onConfirm: (amount: number, reason: string) => void }) {
  const [amount, setAmount] = useState(maximumAmount.toFixed(2));
  const [reason, setReason] = useState("");
  const parsedAmount = Number(amount.replace(",", "."));
  const amountValid = Number.isFinite(parsedAmount) && parsedAmount > 0 && parsedAmount <= maximumAmount;
  const valid = amountValid && reason.trim().length >= 3;
  return <Modal footer={<><Button onClick={onClose}>Cancelar</Button><Button disabled={!valid} onClick={() => onConfirm(parsedAmount, reason.trim())} variant="danger">Solicitar estorno</Button></>} onClose={onClose} open size="sm" title="Solicitar estorno demonstrativo" description={`Pedido ${payment.orderNumber} · saldo disponível de ${formatCurrency(maximumAmount)}`}><div className="grid gap-4"><label className="text-sm font-semibold text-admin-text">Valor<input aria-describedby="payment-refund-amount-help" aria-invalid={!amountValid} className="mt-2 min-h-11 w-full rounded-lg border border-admin-border px-3 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" inputMode="decimal" min="0.01" max={maximumAmount} step="0.01" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} /><span className={`mt-1 block text-xs font-normal ${amountValid ? "text-admin-muted" : "text-danger"}`} id="payment-refund-amount-help">{amountValid ? `Máximo: ${formatCurrency(maximumAmount)}` : "Informe um valor maior que zero e dentro do saldo disponível."}</span></label><label className="text-sm font-semibold text-admin-text">Motivo<textarea className="mt-2 min-h-28 w-full rounded-lg border border-admin-border p-3 font-normal outline-none focus:border-primary focus:ring-2 focus:ring-primary/25" maxLength={300} placeholder="Motivo obrigatório" value={reason} onChange={(event) => setReason(event.target.value)} /><span className="mt-1 block text-xs font-normal text-admin-muted">Mínimo de 3 caracteres.</span></label><p className="rounded-lg bg-danger/10 p-3 text-sm leading-6 text-danger">Não há permissão real, provedor ou estorno financeiro conectado. Esta solicitação existe somente nesta sessão.</p></div></Modal>;
}

async function copyIdentifier(identifier: string, setFeedback: (message: string) => void) {
  if (!identifier) return;
  try {
    await navigator.clipboard.writeText(identifier);
    setFeedback(`Identificador ${identifier} copiado.`);
  } catch {
    setFeedback("Não foi possível copiar automaticamente. Selecione o identificador manualmente.");
  }
}

function Row({ label, value }: { readonly label: string; readonly value: string }) { return <div className="flex justify-between gap-3"><dt className="text-admin-muted">{label}</dt><dd className="text-right font-medium text-admin-text">{value}</dd></div>; }

function paymentTone(status: PaymentStatus): StatusBadgeTone {
  if (status === "PAID") return "success";
  if (status === "FAILED" || status === "CANCELED") return "danger";
  if (status === "REFUNDED") return "neutral";
  if (status === "PENDING" || status === "PARTIALLY_REFUNDED") return "warning";
  return "neutral";
}
