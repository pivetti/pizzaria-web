import type {
  AdminNotification,
  AdminSettings,
  AuditLog,
  Category,
  Combo,
  Coupon,
  Customer,
  CustomerFilters,
  DashboardFilters,
  DashboardSnapshot,
  Delivery,
  DeliveryFilters,
  Employee,
  GlobalSearchResult,
  InventoryFilters,
  InventoryItem,
  OptionGroup,
  Order,
  OrderFilters,
  Payment,
  PaymentFilters,
  Permission,
  Product,
  ProductFilters,
  Refund,
  ReportFilters,
  ReportResult,
  Reservation,
  ReservationFilters,
  Role,
  StockMovement,
  StoreUnit,
} from "../types";

export interface OrderRepository {
  list(filters?: OrderFilters): Promise<ReadonlyArray<Order>>;
  findById(id: string): Promise<Order | null>;
  findByNumber(number: string): Promise<Order | null>;
}

export interface ReservationRepository {
  list(filters?: ReservationFilters): Promise<ReadonlyArray<Reservation>>;
  findById(id: string): Promise<Reservation | null>;
}

export interface ProductRepository {
  list(filters?: ProductFilters): Promise<ReadonlyArray<Product>>;
  findById(id: string): Promise<Product | null>;
  listCategories(): Promise<ReadonlyArray<Category>>;
  listOptionGroups(): Promise<ReadonlyArray<OptionGroup>>;
  listCombos(): Promise<ReadonlyArray<Combo>>;
}

export interface CustomerRepository {
  list(filters?: CustomerFilters): Promise<ReadonlyArray<Customer>>;
  findById(id: string): Promise<Customer | null>;
}

export interface PaymentRepository {
  list(filters?: PaymentFilters): Promise<ReadonlyArray<Payment>>;
  findById(id: string): Promise<Payment | null>;
  listRefunds(): Promise<ReadonlyArray<Refund>>;
}

export interface ReportRepository {
  getReport(filters: ReportFilters): Promise<ReportResult>;
}

export interface DashboardRepository {
  getSnapshot(filters?: DashboardFilters): Promise<DashboardSnapshot>;
}

export interface DeliveryRepository {
  list(filters?: DeliveryFilters): Promise<ReadonlyArray<Delivery>>;
  findById(id: string): Promise<Delivery | null>;
}

export interface InventoryRepository {
  listItems(filters?: InventoryFilters): Promise<ReadonlyArray<InventoryItem>>;
  listMovements(itemId?: string): Promise<ReadonlyArray<StockMovement>>;
}

export interface CouponRepository {
  list(): Promise<ReadonlyArray<Coupon>>;
  findById(id: string): Promise<Coupon | null>;
}

export interface UnitRepository {
  list(): Promise<ReadonlyArray<StoreUnit>>;
  findById(id: string): Promise<StoreUnit | null>;
}

export interface EmployeeRepository {
  list(): Promise<ReadonlyArray<Employee>>;
  findById(id: string): Promise<Employee | null>;
  listRoles(): Promise<ReadonlyArray<Role>>;
  listPermissions(): Promise<ReadonlyArray<Permission>>;
}

export interface NotificationRepository {
  list(): Promise<ReadonlyArray<AdminNotification>>;
  findById(id: string): Promise<AdminNotification | null>;
}

export interface AuditRepository {
  list(): Promise<ReadonlyArray<AuditLog>>;
}

export interface SettingsRepository {
  get(): Promise<AdminSettings>;
}

export interface SearchRepository {
  search(query: string, limit?: number): Promise<ReadonlyArray<GlobalSearchResult>>;
}

export interface AdminRepository {
  readonly orders: OrderRepository;
  readonly reservations: ReservationRepository;
  readonly products: ProductRepository;
  readonly customers: CustomerRepository;
  readonly payments: PaymentRepository;
  readonly reports: ReportRepository;
  readonly dashboard: DashboardRepository;
  readonly deliveries: DeliveryRepository;
  readonly inventory: InventoryRepository;
  readonly coupons: CouponRepository;
  readonly units: UnitRepository;
  readonly employees: EmployeeRepository;
  readonly notifications: NotificationRepository;
  readonly audit: AuditRepository;
  readonly settings: SettingsRepository;
  readonly search: SearchRepository;
}
