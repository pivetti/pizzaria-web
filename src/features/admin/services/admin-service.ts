import type {
  CustomerFilters,
  DashboardFilters,
  DeliveryFilters,
  InventoryFilters,
  OrderFilters,
  PaymentFilters,
  ProductFilters,
  ReportFilters,
  ReservationFilters,
} from "../types";
import type { AdminRepository } from "../repositories/contracts";
import { mockAdminRepository } from "../repositories/mock-repositories";

export class AdminService {
  constructor(private readonly repositories: AdminRepository) {}

  getDashboard(filters?: DashboardFilters) {
    return this.repositories.dashboard.getSnapshot(filters);
  }

  getOrders(filters?: OrderFilters) {
    return this.repositories.orders.list(filters);
  }

  getOrder(id: string) {
    return this.repositories.orders.findById(id);
  }

  getOrderByNumber(number: string) {
    return this.repositories.orders.findByNumber(number);
  }

  async getRecentOrders(limit = 8, filters?: OrderFilters) {
    const orders = await this.repositories.orders.list({
      ...filters,
      sortBy: "createdAt",
      sortDirection: "desc",
    });
    return orders.slice(0, Math.max(0, limit));
  }

  getKanbanOrders(filters?: OrderFilters) {
    return this.repositories.orders.list({
      ...filters,
      statuses: ["PENDING_CONFIRMATION", "CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY", "COMPLETED"],
    });
  }

  getKitchenOrders(filters?: OrderFilters) {
    return this.repositories.orders.list({
      ...filters,
      statuses: ["CONFIRMED", "PREPARING", "READY"],
    });
  }

  getDeliveries(filters?: DeliveryFilters) {
    return this.repositories.deliveries.list(filters);
  }

  getDelivery(id: string) {
    return this.repositories.deliveries.findById(id);
  }

  getReservations(filters?: ReservationFilters) {
    return this.repositories.reservations.list(filters);
  }

  getReservation(id: string) {
    return this.repositories.reservations.findById(id);
  }

  getProducts(filters?: ProductFilters) {
    return this.repositories.products.list(filters);
  }

  getProduct(id: string) {
    return this.repositories.products.findById(id);
  }

  getCategories() {
    return this.repositories.products.listCategories();
  }

  getOptionGroups() {
    return this.repositories.products.listOptionGroups();
  }

  getCombos() {
    return this.repositories.products.listCombos();
  }

  getInventory(filters?: InventoryFilters) {
    return this.repositories.inventory.listItems(filters);
  }

  getStockMovements(itemId?: string) {
    return this.repositories.inventory.listMovements(itemId);
  }

  getCustomers(filters?: CustomerFilters) {
    return this.repositories.customers.list(filters);
  }

  getCustomer(id: string) {
    return this.repositories.customers.findById(id);
  }

  getPayments(filters?: PaymentFilters) {
    return this.repositories.payments.list(filters);
  }

  getPayment(id: string) {
    return this.repositories.payments.findById(id);
  }

  getRefunds() {
    return this.repositories.payments.listRefunds();
  }

  getCoupons() {
    return this.repositories.coupons.list();
  }

  getCoupon(id: string) {
    return this.repositories.coupons.findById(id);
  }

  getUnits() {
    return this.repositories.units.list();
  }

  getUnit(id: string) {
    return this.repositories.units.findById(id);
  }

  getEmployees() {
    return this.repositories.employees.list();
  }

  getEmployee(id: string) {
    return this.repositories.employees.findById(id);
  }

  getRoles() {
    return this.repositories.employees.listRoles();
  }

  getPermissions() {
    return this.repositories.employees.listPermissions();
  }

  getNotifications() {
    return this.repositories.notifications.list();
  }

  getNotification(id: string) {
    return this.repositories.notifications.findById(id);
  }

  getAuditLogs() {
    return this.repositories.audit.list();
  }

  getSettings() {
    return this.repositories.settings.get();
  }

  getReport(filters: ReportFilters) {
    return this.repositories.reports.getReport(filters);
  }

  search(query: string, limit?: number) {
    return this.repositories.search.search(query, limit);
  }
}

export function createAdminService(repositories: AdminRepository) {
  return new AdminService(repositories);
}

export const adminService = createAdminService(mockAdminRepository);
