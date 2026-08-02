import type { FulfillmentType, OrderStatus, PaymentMethod, ReportFilters } from "../types";

export const DEFAULT_REPORT_FROM = "2026-07-19";
export const DEFAULT_REPORT_TO = "2026-07-25";

export function createReportFilters(params: Record<string, string | string[] | undefined>): ReportFilters {
  const from = single(params.from) ?? DEFAULT_REPORT_FROM;
  const to = single(params.to) ?? DEFAULT_REPORT_TO;
  const unit = single(params.unit);
  const fulfillment = oneOf(single(params.fulfillment), ["DELIVERY", "PICKUP"] as const);
  const status = oneOf(single(params.status), ["DRAFT", "PENDING_PAYMENT", "PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "COMPLETED", "CANCELED"] as const);
  const payment = oneOf(single(params.payment), ["PIX", "CREDIT_CARD", "DEBIT_CARD", "CASH", "MEAL_VOUCHER", "BANK_TRANSFER", "OTHER"] as const);
  const category = single(params.category);
  const product = single(params.product);
  return {
    range: { from: `${from}T00:00:00-03:00`, to: `${to}T23:59:59-03:00` },
    unitIds: unit && unit !== "all" ? [unit] : undefined,
    fulfillmentTypes: fulfillment ? [fulfillment as FulfillmentType] : undefined,
    orderStatuses: status ? [status as OrderStatus] : undefined,
    paymentMethods: payment ? [payment as PaymentMethod] : undefined,
    categoryIds: category && category !== "all" ? [category] : undefined,
    productIds: product && product !== "all" ? [product] : undefined,
  };
}

export function single(value: string | string[] | undefined) { return Array.isArray(value) ? value[0] : value; }

function oneOf<const T extends readonly string[]>(value: string | undefined, values: T): T[number] | undefined {
  return value && (values as readonly string[]).includes(value) ? value as T[number] : undefined;
}
