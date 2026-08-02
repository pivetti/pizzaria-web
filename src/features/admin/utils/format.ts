import type {
  AlertPriority,
  CouponStatus,
  CouponType,
  DeliveryStatus,
  EmployeeStatus,
  FulfillmentType,
  InventoryStatus,
  NotificationType,
  OrderOrigin,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductType,
  RefundStatus,
  ReservationStatus,
  RoleCode,
  StockMovementType,
} from "../types";

const LOCALE = "pt-BR";
const DEFAULT_TIME_ZONE = "America/Sao_Paulo";

const currencyFormatter = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "BRL",
});

const numberFormatter = new Intl.NumberFormat(LOCALE);
const percentageFormatter = new Intl.NumberFormat(LOCALE, {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatCurrency(value: number) {
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

export function formatNumber(value: number) {
  return numberFormatter.format(Number.isFinite(value) ? value : 0);
}

export function formatPercentage(value: number, valueIsRatio = false) {
  const ratio = valueIsRatio ? value : value / 100;
  return percentageFormatter.format(Number.isFinite(ratio) ? ratio : 0);
}

function parseDate(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateValue(value: string | Date, options: Intl.DateTimeFormatOptions) {
  const date = parseDate(value);
  return date ? new Intl.DateTimeFormat(LOCALE, options).format(date) : "—";
}

export function formatDate(value: string | Date, timeZone = DEFAULT_TIME_ZONE) {
  return formatDateValue(value, { day: "2-digit", month: "2-digit", year: "numeric", timeZone });
}

export function formatShortDate(value: string | Date, timeZone = DEFAULT_TIME_ZONE) {
  return formatDateValue(value, { day: "2-digit", month: "short", timeZone });
}

export function formatTime(value: string | Date, timeZone = DEFAULT_TIME_ZONE) {
  return formatDateValue(value, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone });
}

export function formatDateTime(value: string | Date, timeZone = DEFAULT_TIME_ZONE) {
  return formatDateValue(value, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  });
}

export function formatDuration(totalMinutes: number) {
  if (!Number.isFinite(totalMinutes)) return "—";
  const minutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (hours === 0) return `${remainingMinutes} min`;
  if (remainingMinutes === 0) return `${hours} h`;
  return `${hours} h ${remainingMinutes} min`;
}

export function formatElapsed(from: string | Date, until: string | Date) {
  const start = parseDate(from);
  const end = parseDate(until);
  if (!start || !end) return "—";
  return formatDuration((end.getTime() - start.getTime()) / 60_000);
}

export const ORDER_STATUS_LABELS = {
  DRAFT: "Rascunho",
  PENDING_PAYMENT: "Aguardando pagamento",
  PENDING_CONFIRMATION: "Aguardando confirmação",
  CONFIRMED: "Confirmado",
  PREPARING: "Em preparação",
  READY: "Pronto",
  OUT_FOR_DELIVERY: "Saiu para entrega",
  COMPLETED: "Concluído",
  CANCELED: "Cancelado",
} satisfies Readonly<Record<OrderStatus, string>>;

export const DELIVERY_STATUS_LABELS = {
  WAITING_ASSIGNMENT: "Aguardando entregador",
  ASSIGNED: "Entregador atribuído",
  OUT_FOR_DELIVERY: "Em rota",
  DELIVERED: "Entregue",
  FAILED: "Falha na entrega",
  CANCELED: "Cancelada",
} satisfies Readonly<Record<DeliveryStatus, string>>;

export const RESERVATION_STATUS_LABELS = {
  PENDING: "Pendente",
  CONFIRMED: "Confirmada",
  ARRIVED: "Cliente chegou",
  SEATED: "Acomodado",
  COMPLETED: "Concluída",
  NO_SHOW: "Não compareceu",
  CANCELED: "Cancelada",
} satisfies Readonly<Record<ReservationStatus, string>>;

export const PAYMENT_STATUS_LABELS = {
  PENDING: "Pendente",
  PAID: "Pago",
  FAILED: "Falhou",
  CANCELED: "Cancelado",
  REFUNDED: "Estornado",
  PARTIALLY_REFUNDED: "Parcialmente estornado",
} satisfies Readonly<Record<PaymentStatus, string>>;

export const PAYMENT_METHOD_LABELS = {
  PIX: "PIX",
  CREDIT_CARD: "Cartão de crédito",
  DEBIT_CARD: "Cartão de débito",
  CASH: "Dinheiro",
  MEAL_VOUCHER: "Vale-refeição",
  BANK_TRANSFER: "Transferência bancária",
  OTHER: "Outro",
} satisfies Readonly<Record<PaymentMethod, string>>;

export const REFUND_STATUS_LABELS = {
  REQUESTED: "Solicitado",
  PROCESSING: "Em processamento",
  COMPLETED: "Concluído",
  FAILED: "Falhou",
  CANCELED: "Cancelado",
} satisfies Readonly<Record<RefundStatus, string>>;

export const INVENTORY_STATUS_LABELS = {
  NORMAL: "Normal",
  LOW: "Baixo",
  CRITICAL: "Crítico",
  OUT_OF_STOCK: "Sem estoque",
} satisfies Readonly<Record<InventoryStatus, string>>;

export const STOCK_MOVEMENT_LABELS = {
  IN: "Entrada",
  OUT: "Saída",
  LOSS: "Perda",
  ADJUSTMENT: "Ajuste",
} satisfies Readonly<Record<StockMovementType, string>>;

export const EMPLOYEE_STATUS_LABELS = {
  ACTIVE: "Ativo",
  INACTIVE: "Inativo",
  INVITED: "Convite pendente",
  SUSPENDED: "Suspenso",
} satisfies Readonly<Record<EmployeeStatus, string>>;

export const ROLE_LABELS = {
  OWNER: "Proprietário",
  ADMIN: "Administrador",
  MANAGER: "Gerente",
  ATTENDANT: "Atendente",
  KITCHEN: "Cozinha",
  DELIVERY_DRIVER: "Entregador",
} satisfies Readonly<Record<RoleCode, string>>;

export const PRODUCT_TYPE_LABELS = {
  PIZZA: "Pizza",
  ESFIHA: "Esfiha",
  DRINK: "Bebida",
  SIDE: "Acompanhamento",
  DESSERT: "Sobremesa",
  COMBO: "Combo",
  OTHER: "Outro",
} satisfies Readonly<Record<ProductType, string>>;

export const FULFILLMENT_LABELS = {
  DELIVERY: "Delivery",
  PICKUP: "Retirada",
} satisfies Readonly<Record<FulfillmentType, string>>;

export const ORDER_ORIGIN_LABELS = {
  WEBSITE: "Site",
  WHATSAPP: "WhatsApp",
  PHONE: "Telefone",
  COUNTER: "Balcão",
  ADMIN: "Painel",
} satisfies Readonly<Record<OrderOrigin, string>>;

export const COUPON_TYPE_LABELS = {
  PERCENTAGE: "Percentual",
  FIXED_AMOUNT: "Valor fixo",
  FREE_DELIVERY: "Entrega grátis",
} satisfies Readonly<Record<CouponType, string>>;

export const COUPON_STATUS_LABELS = {
  SCHEDULED: "Agendado",
  ACTIVE: "Ativo",
  EXPIRED: "Expirado",
  DISABLED: "Desativado",
  LIMIT_REACHED: "Limite atingido",
} satisfies Readonly<Record<CouponStatus, string>>;

export const NOTIFICATION_TYPE_LABELS = {
  NEW_ORDER: "Novo pedido",
  PAYMENT_APPROVED: "Pagamento aprovado",
  PAYMENT_FAILED: "Falha no pagamento",
  ORDER_DELAYED: "Pedido atrasado",
  RESERVATION_CREATED: "Reserva criada",
  RESERVATION_CANCELED: "Reserva cancelada",
  LOW_STOCK: "Estoque baixo",
  PRODUCT_OUT_OF_STOCK: "Produto esgotado",
  DELIVERY_DELAYED: "Entrega atrasada",
  INTEGRATION_FAILED: "Falha de integração",
} satisfies Readonly<Record<NotificationType, string>>;

export const ALERT_PRIORITY_LABELS = {
  INFO: "Informação",
  WARNING: "Atenção",
  CRITICAL: "Crítico",
} satisfies Readonly<Record<AlertPriority, string>>;

export function getStatusLabel<TKey extends string>(labels: Readonly<Record<TKey, string>>, status: TKey) {
  return labels[status];
}
