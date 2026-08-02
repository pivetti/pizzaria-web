import {
  MOCK_REFERENCE_TIME,
  mockAuditLogs,
  mockCategories,
  mockCombos,
  mockCoupons,
  mockCustomers,
  mockDashboardSnapshot,
  mockDeliveries,
  mockEmployees,
  mockInventoryItems,
  mockNotifications,
  mockOptionGroups,
  mockOrders,
  mockPayments,
  mockPermissions,
  mockProducts,
  mockRefunds,
  mockReportResult,
  mockReservations,
  mockRoles,
  mockSettings,
  mockStockMovements,
  mockUnits,
} from "../data/mock-data";
import type {
  ChartPoint,
  Customer,
  CustomerFilters,
  DashboardChart,
  DashboardFilters,
  DashboardPeriod,
  Delivery,
  DeliveryFilters,
  GlobalSearchResult,
  InventoryFilters,
  InventoryItem,
  Order,
  OrderFilters,
  Payment,
  PaymentFilters,
  Product,
  ProductFilters,
  Reservation,
  ReservationFilters,
  ReportFilters,
} from "../types";
import { formatDateTime } from "../utils/format";
import type {
  AdminRepository,
  AuditRepository,
  CouponRepository,
  CustomerRepository,
  DashboardRepository,
  DeliveryRepository,
  EmployeeRepository,
  InventoryRepository,
  NotificationRepository,
  OrderRepository,
  PaymentRepository,
  ProductRepository,
  ReportRepository,
  ReservationRepository,
  SearchRepository,
  SettingsRepository,
  UnitRepository,
} from "./contracts";

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR").trim();
}

function includesQuery(values: ReadonlyArray<string | undefined>, query?: string) {
  if (!query?.trim()) return true;
  const normalizedQuery = normalize(query);
  return values.some((value) => value ? normalize(value).includes(normalizedQuery) : false);
}

function isInsideRange(value: string, from?: string, to?: string) {
  const timestamp = Date.parse(value);
  if (from && timestamp < Date.parse(from)) return false;
  if (to && timestamp > Date.parse(to)) return false;
  return true;
}

function isDelayed(expectedAt: string | undefined, completed: boolean) {
  return Boolean(expectedAt && !completed && Date.parse(expectedAt) < Date.parse(MOCK_REFERENCE_TIME));
}

function filterOrders(filters?: OrderFilters): ReadonlyArray<Order> {
  const filtered = mockOrders.filter((order) => {
    if (!includesQuery([order.number, order.customer.name, order.customer.phone, order.customer.email], filters?.query)) return false;
    if (filters?.range && !isInsideRange(order.createdAt, filters.range.from, filters.range.to)) return false;
    if (filters?.statuses?.length && !filters.statuses.includes(order.status)) return false;
    if (filters?.fulfillmentTypes?.length && !filters.fulfillmentTypes.includes(order.fulfillmentType)) return false;
    if (filters?.paymentMethods?.length && !filters.paymentMethods.includes(order.paymentMethod)) return false;
    if (filters?.origins?.length && !filters.origins.includes(order.origin)) return false;
    if (filters?.unitIds?.length && !filters.unitIds.includes(order.unitId)) return false;
    if (filters?.customerIds?.length && (!order.customerId || !filters.customerIds.includes(order.customerId))) return false;
    if (filters?.minimumTotal !== undefined && order.totals.total < filters.minimumTotal) return false;
    if (filters?.maximumTotal !== undefined && order.totals.total > filters.maximumTotal) return false;
    if (filters?.delayedOnly && !isDelayed(order.promisedAt, order.status === "COMPLETED" || order.status === "CANCELED")) return false;
    if (filters?.withNotesOnly && !order.notes && !order.internalNotes && !order.items.some((item) => item.notes)) return false;
    if (filters?.canceledOnly && order.status !== "CANCELED") return false;
    return true;
  });

  const direction = filters?.sortDirection === "asc" ? 1 : -1;
  const sortBy = filters?.sortBy ?? "createdAt";
  return [...filtered].sort((left, right) => {
    if (sortBy === "total") return (left.totals.total - right.totals.total) * direction;
    const leftValue = sortBy === "customer" ? left.customer.name : sortBy === "number" ? left.number : sortBy === "status" ? left.status : left.createdAt;
    const rightValue = sortBy === "customer" ? right.customer.name : sortBy === "number" ? right.number : sortBy === "status" ? right.status : right.createdAt;
    return leftValue.localeCompare(rightValue, "pt-BR") * direction;
  });
}

function filterReservations(filters?: ReservationFilters): ReadonlyArray<Reservation> {
  return mockReservations.filter((reservation) => {
    if (!includesQuery([reservation.code, reservation.customerName, reservation.customerPhone, reservation.customerEmail], filters?.query)) return false;
    if (filters?.range && !isInsideRange(reservation.startsAt, filters.range.from, filters.range.to)) return false;
    if (filters?.statuses?.length && !filters.statuses.includes(reservation.status)) return false;
    if (filters?.unitIds?.length && !filters.unitIds.includes(reservation.unitId)) return false;
    if (filters?.tableIds?.length && (!reservation.tableId || !filters.tableIds.includes(reservation.tableId))) return false;
    return true;
  });
}

function productAvailableInScope(product: Product, unitIds?: ReadonlyArray<string>) {
  const availability = unitIds?.length
    ? product.availability.filter((item) => unitIds.includes(item.unitId))
    : product.availability;
  return availability.some((item) => item.available);
}

function filterProducts(filters?: ProductFilters): ReadonlyArray<Product> {
  return mockProducts.filter((product) => {
    if (!includesQuery([product.name, product.slug, product.description], filters?.query)) return false;
    if (filters?.categoryIds?.length && !filters.categoryIds.includes(product.categoryId)) return false;
    if (filters?.types?.length && !filters.types.includes(product.type)) return false;
    if (filters?.active !== undefined && product.active !== filters.active) return false;
    if (filters?.featured !== undefined && product.featured !== filters.featured) return false;
    if (filters?.available !== undefined && productAvailableInScope(product, filters.unitIds) !== filters.available) return false;
    return true;
  });
}

function filterCustomers(filters?: CustomerFilters): ReadonlyArray<Customer> {
  return mockCustomers.filter((customer) => {
    if (!includesQuery([customer.name, customer.phone, customer.email], filters?.query)) return false;
    if (filters?.statuses?.length && !filters.statuses.includes(customer.status)) return false;
    if (filters?.marketingConsent !== undefined && customer.marketingConsent !== filters.marketingConsent) return false;
    if (filters?.segment === "NEW" && customer.createdAt < "2026-07-01T00:00:00-03:00") return false;
    if (filters?.segment === "RECURRING" && customer.orderCount < 2) return false;
    if (filters?.segment === "INACTIVE" && customer.status !== "INACTIVE") return false;
    if (filters?.segment === "TOP_SPEND" && customer.totalSpent < 800) return false;
    if (filters?.segment === "TOP_FREQUENCY" && customer.orderCount < 10) return false;
    return true;
  });
}

function filterPayments(filters?: PaymentFilters): ReadonlyArray<Payment> {
  return mockPayments.filter((payment) => {
    if (!includesQuery([payment.id, payment.orderNumber, payment.customerName, payment.externalId], filters?.query)) return false;
    if (filters?.range && !isInsideRange(payment.createdAt, filters.range.from, filters.range.to)) return false;
    if (filters?.methods?.length && !filters.methods.includes(payment.method)) return false;
    if (filters?.statuses?.length && !filters.statuses.includes(payment.status)) return false;
    if (filters?.unitIds?.length && !filters.unitIds.includes(payment.unitId)) return false;
    return true;
  });
}

function filterDeliveries(filters?: DeliveryFilters): ReadonlyArray<Delivery> {
  return mockDeliveries.filter((delivery) => {
    if (!includesQuery([delivery.orderNumber, delivery.customerName, delivery.customerPhone, delivery.address.neighborhood, delivery.driver?.name], filters?.query)) return false;
    if (filters?.statuses?.length && !filters.statuses.includes(delivery.status)) return false;
    if (filters?.unitIds?.length && !filters.unitIds.includes(delivery.unitId)) return false;
    if (filters?.driverIds?.length && (!delivery.driver || !filters.driverIds.includes(delivery.driver.employeeId))) return false;
    if (filters?.delayedOnly && !isDelayed(delivery.expectedAt, delivery.status === "DELIVERED" || delivery.status === "CANCELED")) return false;
    return true;
  });
}

function filterInventory(filters?: InventoryFilters): ReadonlyArray<InventoryItem> {
  return mockInventoryItems.filter((item) => {
    if (!includesQuery([item.name, item.category, item.unitOfMeasure], filters?.query)) return false;
    if (filters?.statuses?.length && !filters.statuses.includes(item.status)) return false;
    if (filters?.types?.length && !filters.types.includes(item.type)) return false;
    if (filters?.unitIds?.length && !filters.unitIds.includes(item.unitId)) return false;
    return true;
  });
}

export class MockOrderRepository implements OrderRepository {
  async list(filters?: OrderFilters) { return filterOrders(filters); }
  async findById(id: string) { return mockOrders.find((order) => order.id === id) ?? null; }
  async findByNumber(number: string) { return mockOrders.find((order) => normalize(order.number) === normalize(number)) ?? null; }
}

export class MockReservationRepository implements ReservationRepository {
  async list(filters?: ReservationFilters) { return filterReservations(filters); }
  async findById(id: string) { return mockReservations.find((reservation) => reservation.id === id) ?? null; }
}

export class MockProductRepository implements ProductRepository {
  async list(filters?: ProductFilters) { return filterProducts(filters); }
  async findById(id: string) { return mockProducts.find((product) => product.id === id) ?? null; }
  async listCategories() { return mockCategories; }
  async listOptionGroups() { return mockOptionGroups; }
  async listCombos() { return mockCombos; }
}

export class MockCustomerRepository implements CustomerRepository {
  async list(filters?: CustomerFilters) { return filterCustomers(filters); }
  async findById(id: string) { return mockCustomers.find((customer) => customer.id === id) ?? null; }
}

export class MockPaymentRepository implements PaymentRepository {
  async list(filters?: PaymentFilters) { return filterPayments(filters); }
  async findById(id: string) { return mockPayments.find((payment) => payment.id === id) ?? null; }
  async listRefunds() { return mockRefunds; }
}

export class MockDashboardRepository implements DashboardRepository {
  async getSnapshot(filters: DashboardFilters = mockDashboardSnapshot.filters) {
    const recentOrders = filterOrders({ unitIds: filters.unitIds, range: dashboardDateRange(filters), sortBy: "createdAt", sortDirection: "desc" }).slice(0, 6);
    const factor = dashboardPeriodFactorFor(filters) * dashboardUnitFactor(filters.unitIds);
    const scalableMetrics = new Set(["GROSS_REVENUE", "NET_REVENUE", "ORDERS", "CANCELED_ORDERS", "CUSTOMERS", "NEW_CUSTOMERS", "RESERVATIONS"]);
    const metrics = mockDashboardSnapshot.metrics.map((metric) => scalableMetrics.has(metric.key)
      ? { ...metric, value: metric.format === "NUMBER" ? Math.round(metric.value * factor) : Math.round(metric.value * factor * 100) / 100 }
      : metric);
    const charts = mockDashboardSnapshot.charts.map((chart) => ({
      ...chart,
      series: chart.series.map((series) => ({
        ...series,
        points: series.points.map((point) => ({
          ...point,
          value: chart.valueFormat === "PERCENTAGE" ? point.value : chart.valueFormat === "NUMBER" ? Math.round(point.value * factor) : Math.round(point.value * factor * 100) / 100,
        })),
      })),
    }));
    return { ...mockDashboardSnapshot, filters, metrics, charts, recentOrders };
  }
}

const dashboardPeriodFactor: Record<DashboardPeriod, number> = {
  TODAY: 1,
  YESTERDAY: 0.91,
  LAST_7_DAYS: 6.4,
  LAST_30_DAYS: 26.8,
  THIS_MONTH: 21.5,
  CUSTOM: 4.2,
};

function dashboardPeriodFactorFor(filters: DashboardFilters) {
  if (filters.period !== "CUSTOM" || !filters.customRange) return dashboardPeriodFactor[filters.period];
  const from = Date.parse(filters.customRange.from);
  const to = Date.parse(filters.customRange.to);
  return Number.isFinite(from) && Number.isFinite(to) ? Math.max(1, Math.ceil((to - from) / 86_400_000)) * 0.92 : dashboardPeriodFactor.CUSTOM;
}

function dashboardDateRange(filters: DashboardFilters) {
  if (filters.period === "CUSTOM" && filters.customRange) return filters.customRange;
  if (filters.period === "YESTERDAY") return { from: "2026-07-24T00:00:00-03:00", to: "2026-07-24T23:59:59-03:00" };
  if (filters.period === "LAST_7_DAYS") return { from: "2026-07-19T00:00:00-03:00", to: "2026-07-25T23:59:59-03:00" };
  if (filters.period === "LAST_30_DAYS") return { from: "2026-06-26T00:00:00-03:00", to: "2026-07-25T23:59:59-03:00" };
  if (filters.period === "THIS_MONTH") return { from: "2026-07-01T00:00:00-03:00", to: "2026-07-25T23:59:59-03:00" };
  return { from: "2026-07-25T00:00:00-03:00", to: "2026-07-25T23:59:59-03:00" };
}

function dashboardUnitFactor(unitIds?: ReadonlyArray<string>) {
  if (!unitIds || unitIds.length !== 1) return 1;
  return unitIds[0] === "unit-centro" ? 0.75 : 0.25;
}

export class MockDeliveryRepository implements DeliveryRepository {
  async list(filters?: DeliveryFilters) { return filterDeliveries(filters); }
  async findById(id: string) { return mockDeliveries.find((delivery) => delivery.id === id) ?? null; }
}

export class MockInventoryRepository implements InventoryRepository {
  async listItems(filters?: InventoryFilters) { return filterInventory(filters); }
  async listMovements(itemId?: string) { return itemId ? mockStockMovements.filter((movement) => movement.inventoryItemId === itemId) : mockStockMovements; }
}

export class MockCouponRepository implements CouponRepository {
  async list() { return mockCoupons; }
  async findById(id: string) { return mockCoupons.find((coupon) => coupon.id === id) ?? null; }
}

export class MockUnitRepository implements UnitRepository {
  async list() { return mockUnits; }
  async findById(id: string) { return mockUnits.find((unit) => unit.id === id) ?? null; }
}

export class MockEmployeeRepository implements EmployeeRepository {
  async list() { return mockEmployees; }
  async findById(id: string) { return mockEmployees.find((employee) => employee.id === id) ?? null; }
  async listRoles() { return mockRoles; }
  async listPermissions() { return mockPermissions; }
}

export class MockNotificationRepository implements NotificationRepository {
  async list() { return [...mockNotifications].sort((left, right) => right.createdAt.localeCompare(left.createdAt)); }
  async findById(id: string) { return mockNotifications.find((notification) => notification.id === id) ?? null; }
}

export class MockAuditRepository implements AuditRepository {
  async list() { return [...mockAuditLogs].sort((left, right) => right.occurredAt.localeCompare(left.occurredAt)); }
}

export class MockSettingsRepository implements SettingsRepository {
  async get() { return mockSettings; }
}

export class MockReportRepository implements ReportRepository {
  async getReport(filters: Parameters<ReportRepository["getReport"]>[0]) {
    const factor = reportFilterFactor(filters);
    const grossRevenue = roundMoney(mockReportResult.summary.grossRevenue * factor);
    const totalOrders = Math.max(0, Math.round(mockReportResult.summary.totalOrders * factor));
    const summary = {
      ...mockReportResult.summary,
      grossRevenue,
      netRevenue: roundMoney(mockReportResult.summary.netRevenue * factor),
      totalOrders,
      averageTicket: totalOrders > 0 ? roundMoney(grossRevenue / totalOrders) : 0,
      totalDiscounts: roundMoney(mockReportResult.summary.totalDiscounts * factor),
      totalDeliveryFees: roundMoney(mockReportResult.summary.totalDeliveryFees * factor),
    };
    const charts = mockReportResult.charts.map((chart) => transformReportChart(chart, filters, factor));
    return { ...mockReportResult, filters, summary, charts };
  }
}

const reportUnitShares: Readonly<Record<string, number>> = { "unit-centro": 0.75, "unit-norte": 0.25 };
const reportFulfillmentShares: Readonly<Record<string, number>> = { DELIVERY: 0.71, PICKUP: 0.29 };
const reportPaymentShares: Readonly<Record<string, number>> = { PIX: 0.46, CREDIT_CARD: 0.27, DEBIT_CARD: 0.14, CASH: 0.13 };
const reportStatusShares: Readonly<Record<string, number>> = { DRAFT: 0.02, PENDING_PAYMENT: 0.06, PENDING_CONFIRMATION: 0.08, CONFIRMED: 0.1, PREPARING: 0.16, READY: 0.1, OUT_FOR_DELIVERY: 0.13, COMPLETED: 0.3, CANCELED: 0.05 };
const reportProductVolumes: Readonly<Record<string, number>> = { "product-pizza-chefia": 74, "product-esfiha-carne": 52, "product-soda-2l": 31, "product-garlic-bread": 16, "product-dessert-brownie": 8 };
const reportCategoryVolumes: Readonly<Record<string, number>> = { "category-pizzas": 88, "category-esfihas": 63, "category-combos": 22, "category-drinks": 41, "category-sides": 16, "category-desserts": 8 };

function reportFilterFactor(filters: ReportFilters) {
  const from = Date.parse(filters.range.from);
  const to = Date.parse(filters.range.to);
  const days = Number.isFinite(from) && Number.isFinite(to) ? Math.max(1, Math.ceil((to - from) / 86_400_000)) : 7;
  return (days / 7)
    * selectedShare(filters.unitIds, reportUnitShares)
    * selectedShare(filters.fulfillmentTypes, reportFulfillmentShares)
    * selectedShare(filters.orderStatuses, reportStatusShares)
    * selectedShare(filters.paymentMethods, reportPaymentShares)
    * selectedVolumeShare(filters.categoryIds, reportCategoryVolumes)
    * selectedVolumeShare(filters.productIds, reportProductVolumes);
}

function roundMoney(value: number) { return Math.round(value * 100) / 100; }

function selectedShare(values: ReadonlyArray<string> | undefined, shares: Readonly<Record<string, number>>) {
  if (!values?.length) return 1;
  return values.reduce((total, value) => total + (shares[value] ?? 0), 0);
}

function selectedVolumeShare(values: ReadonlyArray<string> | undefined, volumes: Readonly<Record<string, number>>) {
  if (!values?.length) return 1;
  const totalVolume = Object.values(volumes).reduce((total, value) => total + value, 0);
  return totalVolume > 0 ? values.reduce((total, value) => total + (volumes[value] ?? 0), 0) / totalVolume : 0;
}

function transformReportChart(chart: DashboardChart, filters: ReportFilters, factor: number): DashboardChart {
  const transformedSeries = chart.series.map((series) => {
    const selection = selectReportPoints(chart.id, series.points, filters);
    const percentageTotal = selection.normalizePercentage ? selection.points.reduce((total, point) => total + point.value, 0) : 0;
    const points = selection.points.map((point) => ({
      ...point,
      value: chart.valueFormat === "PERCENTAGE"
        ? selection.normalizePercentage && percentageTotal > 0 ? roundMoney((point.value / percentageTotal) * 100) : point.value
        : chart.valueFormat === "NUMBER" ? Math.round(point.value * factor) : roundMoney(point.value * factor),
    })).sort((left, right) => chart.id === "top-products" || chart.id === "top-categories" ? right.value - left.value || left.key.localeCompare(right.key) : 0);
    return { ...series, points };
  });
  const pointCount = transformedSeries.reduce((total, series) => total + series.points.length, 0);
  return {
    ...chart,
    description: `${chart.description} Visão ajustada aos filtros demonstrativos.`,
    accessibleSummary: pointCount > 0
      ? `${chart.title} contém ${pointCount} ${pointCount === 1 ? "resultado demonstrativo" : "resultados demonstrativos"} após os filtros selecionados.`
      : `${chart.title} não possui ocorrências demonstrativas para os filtros selecionados.`,
    series: transformedSeries,
  };
}

function selectReportPoints(chartId: string, originalPoints: ReadonlyArray<ChartPoint>, filters: ReportFilters): { points: ReadonlyArray<ChartPoint>; normalizePercentage: boolean } {
  if (chartId === "payment-methods" && filters.paymentMethods?.length) {
    const chartKeys: Readonly<Record<string, string>> = { PIX: "pix", CREDIT_CARD: "credit", DEBIT_CARD: "debit", CASH: "cash" };
    const selected = new Set(filters.paymentMethods.map((method) => chartKeys[method]).filter((key): key is string => Boolean(key)));
    return { points: originalPoints.filter((point) => selected.has(point.key)), normalizePercentage: true };
  }
  if (chartId === "fulfillment" && filters.fulfillmentTypes?.length) {
    const chartKeys: Readonly<Record<string, string>> = { DELIVERY: "delivery", PICKUP: "pickup" };
    const selected = new Set(filters.fulfillmentTypes.map((type) => chartKeys[type]));
    return { points: originalPoints.filter((point) => selected.has(point.key)), normalizePercentage: true };
  }
  if (chartId === "sales-by-unit" && filters.unitIds?.length) {
    const chartKeys: Readonly<Record<string, string>> = { "unit-centro": "center", "unit-norte": "north" };
    const selected = new Set(filters.unitIds.map((unitId) => chartKeys[unitId]).filter((key): key is string => Boolean(key)));
    return { points: originalPoints.filter((point) => selected.has(point.key)), normalizePercentage: false };
  }
  if (chartId === "top-products" && (filters.productIds?.length || filters.categoryIds?.length)) {
    const points = mockProducts
      .filter((product) => !filters.categoryIds?.length || filters.categoryIds.includes(product.categoryId))
      .filter((product) => !filters.productIds?.length || filters.productIds.includes(product.id))
      .map((product) => ({ key: product.id, label: product.name, value: reportProductVolumes[product.id] ?? 0 }));
    return { points, normalizePercentage: false };
  }
  if (chartId === "top-categories" && (filters.productIds?.length || filters.categoryIds?.length)) {
    const productCategoryIds = filters.productIds?.length
      ? new Set(mockProducts.filter((product) => filters.productIds?.includes(product.id)).map((product) => product.categoryId))
      : null;
    const points = mockCategories
      .filter((category) => !filters.categoryIds?.length || filters.categoryIds.includes(category.id))
      .filter((category) => !productCategoryIds || productCategoryIds.has(category.id))
      .map((category) => ({ key: category.id, label: category.name, value: reportCategoryVolumes[category.id] ?? 0 }));
    return { points, normalizePercentage: false };
  }
  if (chartId === "cancellations" && filters.orderStatuses?.length && !filters.orderStatuses.includes("CANCELED")) {
    return { points: [], normalizePercentage: false };
  }
  return { points: originalPoints, normalizePercentage: false };
}

export class MockSearchRepository implements SearchRepository {
  async search(query: string, limit = 10): Promise<ReadonlyArray<GlobalSearchResult>> {
    const normalizedQuery = normalize(query);

    const results: GlobalSearchResult[] = [
      ...mockOrders.map((order) => ({ type: "ORDER" as const, entityType: "ORDER" as const, id: order.id, label: order.number, description: `${order.customer.name} · ${order.status}`, href: `/admin/pedidos/${order.id}`, keywords: [order.number, order.customer.name, order.customer.phone] })),
      ...mockCustomers.map((customer) => ({ type: "CUSTOMER" as const, entityType: "CUSTOMER" as const, id: customer.id, label: customer.name, description: customer.phone, href: `/admin/clientes/${customer.id}`, keywords: [customer.name, customer.phone, customer.email ?? ""] })),
      ...mockProducts.map((product) => ({ type: "PRODUCT" as const, entityType: "PRODUCT" as const, id: product.id, label: product.name, description: product.description, href: `/admin/cardapio/produtos/${product.id}`, keywords: [product.name, product.slug, product.description] })),
      ...mockReservations.map((reservation) => ({ type: "RESERVATION" as const, entityType: "RESERVATION" as const, id: reservation.id, label: reservation.code, description: `${reservation.customerName} · ${formatDateTime(reservation.startsAt)}`, href: `/admin/reservas/${reservation.id}`, keywords: [reservation.code, reservation.customerName, reservation.customerPhone] })),
      ...mockPayments.map((payment) => ({ type: "PAYMENT" as const, entityType: "PAYMENT" as const, id: payment.id, label: payment.orderNumber, description: `${payment.customerName} · ${payment.status}`, href: "/admin/pagamentos", keywords: [payment.id, payment.orderNumber, payment.customerName, payment.externalId ?? ""] })),
    ];

    return results
      .filter((result) => !normalizedQuery || result.keywords.some((keyword) => normalize(keyword).includes(normalizedQuery)))
      .slice(0, Math.max(0, limit));
  }
}

const orderRepository = new MockOrderRepository();
const reservationRepository = new MockReservationRepository();
const productRepository = new MockProductRepository();
const customerRepository = new MockCustomerRepository();
const paymentRepository = new MockPaymentRepository();
const reportRepository = new MockReportRepository();
const dashboardRepository = new MockDashboardRepository();
const deliveryRepository = new MockDeliveryRepository();
const inventoryRepository = new MockInventoryRepository();
const couponRepository = new MockCouponRepository();
const unitRepository = new MockUnitRepository();
const employeeRepository = new MockEmployeeRepository();
const notificationRepository = new MockNotificationRepository();
const auditRepository = new MockAuditRepository();
const settingsRepository = new MockSettingsRepository();
const searchRepository = new MockSearchRepository();

export const mockAdminRepository: AdminRepository = {
  orders: orderRepository,
  reservations: reservationRepository,
  products: productRepository,
  customers: customerRepository,
  payments: paymentRepository,
  reports: reportRepository,
  dashboard: dashboardRepository,
  deliveries: deliveryRepository,
  inventory: inventoryRepository,
  coupons: couponRepository,
  units: unitRepository,
  employees: employeeRepository,
  notifications: notificationRepository,
  audit: auditRepository,
  settings: settingsRepository,
  search: searchRepository,
};
