export type EntityId = string;
export type IsoDate = string;
export type IsoDateTime = string;
export type SortDirection = "asc" | "desc";
export type DataMode = "DEMO" | "LIVE";

export interface DateRange {
  readonly from: IsoDateTime;
  readonly to: IsoDateTime;
}

export interface PaginationParams {
  readonly page: number;
  readonly pageSize: number;
}

export interface PaginatedResult<T> {
  readonly items: ReadonlyArray<T>;
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
}

export interface UnitScopedFilter {
  readonly unitIds?: ReadonlyArray<EntityId>;
}

export interface EntityReference {
  readonly type: SearchEntityType;
  readonly id: EntityId;
  readonly label: string;
  readonly href: string;
}

export type FulfillmentType = "DELIVERY" | "PICKUP";
export type OrderOrigin = "WEBSITE" | "WHATSAPP" | "PHONE" | "COUNTER" | "ADMIN";
export type OrderStatus =
  | "DRAFT"
  | "PENDING_PAYMENT"
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELED";

export interface Address {
  readonly street: string;
  readonly number: string;
  readonly complement?: string;
  readonly neighborhood: string;
  readonly city: string;
  readonly state: string;
  readonly postalCode: string;
  readonly reference?: string;
  readonly latitude?: number;
  readonly longitude?: number;
}

export interface OrderCustomerSnapshot {
  readonly name: string;
  readonly phone: string;
  readonly email?: string;
}

export interface FlavorFraction {
  readonly flavorId: EntityId;
  readonly name: string;
  readonly fraction: number;
  readonly priceAdjustment: number;
}

export interface OrderItemOption {
  readonly optionGroupId: EntityId;
  readonly optionGroupName: string;
  readonly optionId: EntityId;
  readonly optionName: string;
  readonly quantity: number;
  readonly unitPrice: number;
}

export interface OrderItem {
  readonly id: EntityId;
  readonly productId: EntityId;
  readonly productName: string;
  readonly productType: ProductType;
  readonly variantId?: EntityId;
  readonly variantName?: string;
  readonly sku?: string;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly totalPrice: number;
  readonly flavors: ReadonlyArray<FlavorFraction>;
  readonly options: ReadonlyArray<OrderItemOption>;
  readonly removedIngredients: ReadonlyArray<string>;
  readonly notes?: string;
}

export interface OrderStatusHistoryEntry {
  readonly id: EntityId;
  readonly fromStatus?: OrderStatus;
  readonly toStatus: OrderStatus;
  readonly changedAt: IsoDateTime;
  readonly changedByEmployeeId?: EntityId;
  readonly changedByName: string;
  readonly note?: string;
}

export interface OrderTotals {
  readonly subtotal: number;
  readonly discount: number;
  readonly deliveryFee: number;
  readonly serviceFee: number;
  readonly total: number;
}

export interface Order {
  readonly id: EntityId;
  readonly number: string;
  readonly unitId: EntityId;
  readonly origin: OrderOrigin;
  readonly status: OrderStatus;
  readonly fulfillmentType: FulfillmentType;
  readonly createdAt: IsoDateTime;
  readonly updatedAt: IsoDateTime;
  readonly promisedAt?: IsoDateTime;
  readonly completedAt?: IsoDateTime;
  readonly canceledAt?: IsoDateTime;
  readonly cancellationReason?: string;
  readonly customerId?: EntityId;
  readonly customer: OrderCustomerSnapshot;
  readonly deliveryAddress?: Address;
  readonly pickupTime?: IsoDateTime;
  readonly items: ReadonlyArray<OrderItem>;
  readonly totals: OrderTotals;
  readonly paymentId?: EntityId;
  readonly paymentMethod: PaymentMethod;
  readonly paymentStatus: PaymentStatus;
  readonly couponCode?: string;
  readonly notes?: string;
  readonly internalNotes?: string;
  readonly assignedEmployeeId?: EntityId;
  readonly deliveryId?: EntityId;
  readonly statusHistory: ReadonlyArray<OrderStatusHistoryEntry>;
  readonly tags: ReadonlyArray<string>;
}

export interface OrderFilters extends UnitScopedFilter {
  readonly query?: string;
  readonly range?: DateRange;
  readonly statuses?: ReadonlyArray<OrderStatus>;
  readonly fulfillmentTypes?: ReadonlyArray<FulfillmentType>;
  readonly paymentMethods?: ReadonlyArray<PaymentMethod>;
  readonly origins?: ReadonlyArray<OrderOrigin>;
  readonly customerIds?: ReadonlyArray<EntityId>;
  readonly minimumTotal?: number;
  readonly maximumTotal?: number;
  readonly delayedOnly?: boolean;
  readonly withNotesOnly?: boolean;
  readonly canceledOnly?: boolean;
  readonly sortBy?: "createdAt" | "number" | "customer" | "total" | "status";
  readonly sortDirection?: SortDirection;
}

export type DeliveryStatus =
  | "WAITING_ASSIGNMENT"
  | "ASSIGNED"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "FAILED"
  | "CANCELED";

export interface DeliveryDriver {
  readonly employeeId: EntityId;
  readonly name: string;
  readonly phone: string;
  readonly vehicle?: string;
}

export interface DeliveryStatusHistoryEntry {
  readonly status: DeliveryStatus;
  readonly changedAt: IsoDateTime;
  readonly changedByName: string;
  readonly note?: string;
}

export interface Delivery {
  readonly id: EntityId;
  readonly orderId: EntityId;
  readonly orderNumber: string;
  readonly unitId: EntityId;
  readonly status: DeliveryStatus;
  readonly customerName: string;
  readonly customerPhone: string;
  readonly address: Address;
  readonly orderTotal: number;
  readonly paymentMethod: PaymentMethod;
  readonly changeFor?: number;
  readonly driver?: DeliveryDriver;
  readonly expectedAt: IsoDateTime;
  readonly assignedAt?: IsoDateTime;
  readonly departedAt?: IsoDateTime;
  readonly deliveredAt?: IsoDateTime;
  readonly failedReason?: string;
  readonly notes?: string;
  readonly history: ReadonlyArray<DeliveryStatusHistoryEntry>;
}

export interface DeliveryFilters extends UnitScopedFilter {
  readonly query?: string;
  readonly statuses?: ReadonlyArray<DeliveryStatus>;
  readonly driverIds?: ReadonlyArray<EntityId>;
  readonly delayedOnly?: boolean;
}

export type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "ARRIVED"
  | "SEATED"
  | "COMPLETED"
  | "NO_SHOW"
  | "CANCELED";
export type ReservationOrigin = "WEBSITE" | "WHATSAPP" | "PHONE" | "COUNTER" | "ADMIN";

export interface ReservationStatusHistoryEntry {
  readonly status: ReservationStatus;
  readonly changedAt: IsoDateTime;
  readonly changedByName: string;
  readonly note?: string;
}

export interface Reservation {
  readonly id: EntityId;
  readonly code: string;
  readonly unitId: EntityId;
  readonly customerId?: EntityId;
  readonly customerName: string;
  readonly customerPhone: string;
  readonly customerEmail?: string;
  readonly partySize: number;
  readonly startsAt: IsoDateTime;
  readonly durationMinutes: number;
  readonly tableId?: EntityId;
  readonly tableName?: string;
  readonly area?: string;
  readonly occasion?: string;
  readonly notes?: string;
  readonly internalNotes?: string;
  readonly status: ReservationStatus;
  readonly origin: ReservationOrigin;
  readonly createdAt: IsoDateTime;
  readonly history: ReadonlyArray<ReservationStatusHistoryEntry>;
}

export interface ReservationFilters extends UnitScopedFilter {
  readonly query?: string;
  readonly range?: DateRange;
  readonly statuses?: ReadonlyArray<ReservationStatus>;
  readonly tableIds?: ReadonlyArray<EntityId>;
}

export type ProductType = "PIZZA" | "ESFIHA" | "DRINK" | "SIDE" | "DESSERT" | "COMBO" | "OTHER";
export type FlavorPricingRule = "HIGHEST_PRICE" | "AVERAGE_PRICE" | "SPECIFIC_PRICE";

export interface ProductAvailability {
  readonly unitId: EntityId;
  readonly available: boolean;
  readonly unavailableUntil?: IsoDateTime;
  readonly reason?: string;
}

export interface Category {
  readonly id: EntityId;
  readonly name: string;
  readonly slug: string;
  readonly description?: string;
  readonly imageUrl?: string;
  readonly active: boolean;
  readonly order: number;
  readonly updatedAt: IsoDateTime;
}

export interface ProductVariant {
  readonly id: EntityId;
  readonly name: string;
  readonly sku: string;
  readonly price: number;
  readonly cost: number;
  readonly active: boolean;
  readonly order: number;
  readonly availability: ReadonlyArray<ProductAvailability>;
}

export interface Flavor {
  readonly id: EntityId;
  readonly name: string;
  readonly description?: string;
  readonly additionalPrice: number;
  readonly active: boolean;
  readonly order: number;
  readonly availableVariantIds: ReadonlyArray<EntityId>;
  readonly availability: ReadonlyArray<ProductAvailability>;
}

export type OptionGroupType = "CRUST" | "EXTRA" | "REMOVAL" | "SIDE" | "CHOICE";

export interface MenuOption {
  readonly id: EntityId;
  readonly name: string;
  readonly description?: string;
  readonly priceAdjustment: number;
  readonly active: boolean;
  readonly order: number;
  readonly availability: ReadonlyArray<ProductAvailability>;
}

export interface OptionGroup {
  readonly id: EntityId;
  readonly name: string;
  readonly description?: string;
  readonly type: OptionGroupType;
  readonly minimumSelections: number;
  readonly maximumSelections: number;
  readonly required: boolean;
  readonly active: boolean;
  readonly order: number;
  readonly options: ReadonlyArray<MenuOption>;
}

export interface Product {
  readonly id: EntityId;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  readonly categoryId: EntityId;
  readonly type: ProductType;
  readonly imageUrl?: string;
  readonly featured: boolean;
  readonly active: boolean;
  readonly preparationTimeMinutes: number;
  readonly maximumFlavors: number;
  readonly flavorPricingRule: FlavorPricingRule;
  readonly order: number;
  readonly variants: ReadonlyArray<ProductVariant>;
  readonly flavors: ReadonlyArray<Flavor>;
  readonly optionGroups: ReadonlyArray<OptionGroup>;
  readonly availability: ReadonlyArray<ProductAvailability>;
  readonly createdAt: IsoDateTime;
  readonly updatedAt: IsoDateTime;
}

export interface ComboItem {
  readonly id: EntityId;
  readonly productId: EntityId;
  readonly productName: string;
  readonly quantity: number;
  readonly allowedOptionGroupIds: ReadonlyArray<EntityId>;
}

export interface Combo {
  readonly id: EntityId;
  readonly name: string;
  readonly slug: string;
  readonly description: string;
  readonly price: number;
  readonly active: boolean;
  readonly startsAt?: IsoDateTime;
  readonly endsAt?: IsoDateTime;
  readonly items: ReadonlyArray<ComboItem>;
  readonly availability: ReadonlyArray<ProductAvailability>;
  readonly updatedAt: IsoDateTime;
}

export interface ProductFilters extends UnitScopedFilter {
  readonly query?: string;
  readonly categoryIds?: ReadonlyArray<EntityId>;
  readonly types?: ReadonlyArray<ProductType>;
  readonly active?: boolean;
  readonly available?: boolean;
  readonly featured?: boolean;
}

export type InventoryStatus = "NORMAL" | "LOW" | "CRITICAL" | "OUT_OF_STOCK";
export type StockItemType = "INGREDIENT" | "SUPPLY" | "PACKAGING" | "BEVERAGE";
export type StockMovementType = "IN" | "OUT" | "LOSS" | "ADJUSTMENT";

export interface InventoryItem {
  readonly id: EntityId;
  readonly unitId: EntityId;
  readonly name: string;
  readonly category: string;
  readonly type: StockItemType;
  readonly unitOfMeasure: string;
  readonly currentQuantity: number;
  readonly minimumQuantity: number;
  readonly averageCost: number;
  readonly status: InventoryStatus;
  readonly lastMovementAt: IsoDateTime;
}

export interface StockMovement {
  readonly id: EntityId;
  readonly inventoryItemId: EntityId;
  readonly unitId: EntityId;
  readonly type: StockMovementType;
  readonly quantity: number;
  readonly previousQuantity: number;
  readonly resultingQuantity: number;
  readonly unitCost?: number;
  readonly reason: string;
  readonly performedByEmployeeId: EntityId;
  readonly performedByName: string;
  readonly occurredAt: IsoDateTime;
}

export interface InventoryFilters extends UnitScopedFilter {
  readonly query?: string;
  readonly statuses?: ReadonlyArray<InventoryStatus>;
  readonly types?: ReadonlyArray<StockItemType>;
}

export type CustomerStatus = "ACTIVE" | "INACTIVE" | "BLOCKED";

export interface CustomerAddress extends Address {
  readonly id: EntityId;
  readonly label: string;
  readonly primary: boolean;
}

export interface Customer {
  readonly id: EntityId;
  readonly name: string;
  readonly phone: string;
  readonly email?: string;
  readonly birthDate?: IsoDate;
  readonly status: CustomerStatus;
  readonly marketingConsent: boolean;
  readonly addresses: ReadonlyArray<CustomerAddress>;
  readonly orderCount: number;
  readonly totalSpent: number;
  readonly averageTicket: number;
  readonly lastOrderAt?: IsoDateTime;
  readonly createdAt: IsoDateTime;
  readonly internalNotes?: string;
}

export interface CustomerFilters {
  readonly query?: string;
  readonly statuses?: ReadonlyArray<CustomerStatus>;
  readonly marketingConsent?: boolean;
  readonly segment?: "NEW" | "RECURRING" | "INACTIVE" | "TOP_SPEND" | "TOP_FREQUENCY";
}

export type PaymentMethod =
  | "PIX"
  | "CREDIT_CARD"
  | "DEBIT_CARD"
  | "CASH"
  | "MEAL_VOUCHER"
  | "BANK_TRANSFER"
  | "OTHER";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELED" | "REFUNDED" | "PARTIALLY_REFUNDED";
export type RefundStatus = "REQUESTED" | "PROCESSING" | "COMPLETED" | "FAILED" | "CANCELED";

export interface PaymentStatusHistoryEntry {
  readonly status: PaymentStatus;
  readonly changedAt: IsoDateTime;
  readonly changedByName: string;
  readonly note?: string;
}

export interface Payment {
  readonly id: EntityId;
  readonly orderId: EntityId;
  readonly orderNumber: string;
  readonly customerId?: EntityId;
  readonly customerName: string;
  readonly unitId: EntityId;
  readonly method: PaymentMethod;
  readonly provider: string;
  readonly amount: number;
  readonly status: PaymentStatus;
  readonly externalId?: string;
  readonly createdAt: IsoDateTime;
  readonly paidAt?: IsoDateTime;
  readonly updatedAt: IsoDateTime;
  readonly history: ReadonlyArray<PaymentStatusHistoryEntry>;
}

export interface Refund {
  readonly id: EntityId;
  readonly paymentId: EntityId;
  readonly orderId: EntityId;
  readonly orderNumber: string;
  readonly originalAmount: number;
  readonly amount: number;
  readonly reason: string;
  readonly requestedByEmployeeId: EntityId;
  readonly requestedByName: string;
  readonly status: RefundStatus;
  readonly requestedAt: IsoDateTime;
  readonly completedAt?: IsoDateTime;
}

export interface PaymentFilters extends UnitScopedFilter {
  readonly query?: string;
  readonly range?: DateRange;
  readonly methods?: ReadonlyArray<PaymentMethod>;
  readonly statuses?: ReadonlyArray<PaymentStatus>;
}

export type CouponType = "PERCENTAGE" | "FIXED_AMOUNT" | "FREE_DELIVERY";
export type CouponStatus = "SCHEDULED" | "ACTIVE" | "EXPIRED" | "DISABLED" | "LIMIT_REACHED";

export interface Coupon {
  readonly id: EntityId;
  readonly code: string;
  readonly description: string;
  readonly type: CouponType;
  readonly value: number;
  readonly minimumOrder: number;
  readonly maximumDiscount?: number;
  readonly startsAt: IsoDateTime;
  readonly endsAt: IsoDateTime;
  readonly totalUsageLimit?: number;
  readonly usageLimitPerCustomer?: number;
  readonly usageCount: number;
  readonly discountGranted: number;
  readonly generatedRevenue: number;
  readonly active: boolean;
  readonly status: CouponStatus;
  readonly unitIds: ReadonlyArray<EntityId>;
  readonly productIds: ReadonlyArray<EntityId>;
  readonly categoryIds: ReadonlyArray<EntityId>;
  readonly newCustomersOnly: boolean;
  readonly allowedWeekdays: ReadonlyArray<number>;
  readonly allowedStartTime?: string;
  readonly allowedEndTime?: string;
}

export interface BusinessHoursPeriod {
  readonly opensAt: string;
  readonly closesAt: string;
}

export interface BusinessHours {
  readonly id: EntityId;
  readonly unitId: EntityId;
  readonly weekday: number;
  readonly closed: boolean;
  readonly periods: ReadonlyArray<BusinessHoursPeriod>;
}

export interface SpecialHours {
  readonly id: EntityId;
  readonly unitId: EntityId;
  readonly date: IsoDate;
  readonly label: string;
  readonly closed: boolean;
  readonly periods: ReadonlyArray<BusinessHoursPeriod>;
}

export interface DeliveryArea {
  readonly id: EntityId;
  readonly unitId: EntityId;
  readonly name: string;
  readonly neighborhoods: ReadonlyArray<string>;
  readonly city: string;
  readonly fee: number;
  readonly minimumOrder: number;
  readonly estimatedMinutes: number;
  readonly active: boolean;
}

export interface RestaurantTable {
  readonly id: EntityId;
  readonly unitId: EntityId;
  readonly code: string;
  readonly name: string;
  readonly capacity: number;
  readonly area: string;
  readonly active: boolean;
  readonly temporarilyUnavailable: boolean;
}

export interface StoreUnit {
  readonly id: EntityId;
  readonly name: string;
  readonly slug: string;
  readonly taxId: string;
  readonly phone: string;
  readonly email: string;
  readonly address: Address;
  readonly timezone: string;
  readonly active: boolean;
  readonly acceptsOrders: boolean;
  readonly temporarilyPausedUntil?: IsoDateTime;
  readonly businessHours: ReadonlyArray<BusinessHours>;
  readonly specialHours: ReadonlyArray<SpecialHours>;
  readonly deliveryAreas: ReadonlyArray<DeliveryArea>;
  readonly tables: ReadonlyArray<RestaurantTable>;
}

export type RoleCode = "OWNER" | "ADMIN" | "MANAGER" | "ATTENDANT" | "KITCHEN" | "DELIVERY_DRIVER";
export type EmployeeStatus = "ACTIVE" | "INACTIVE" | "INVITED" | "SUSPENDED";
export type PermissionCode =
  | "dashboard.view"
  | "orders.read"
  | "orders.create"
  | "orders.update"
  | "orders.update_status"
  | "orders.cancel"
  | "kitchen.read"
  | "kitchen.update_status"
  | "deliveries.read"
  | "deliveries.assign"
  | "deliveries.update_status"
  | "reservations.read"
  | "reservations.create"
  | "reservations.update"
  | "reservations.cancel"
  | "menu.read"
  | "menu.create"
  | "menu.update"
  | "menu.delete"
  | "inventory.read"
  | "inventory.update"
  | "customers.read"
  | "customers.update"
  | "payments.read"
  | "payments.reconcile"
  | "payments.refund"
  | "coupons.read"
  | "coupons.manage"
  | "stores.read"
  | "stores.manage"
  | "employees.read"
  | "employees.manage"
  | "reports.view"
  | "reports.export"
  | "audit.read"
  | "settings.manage";

export interface Permission {
  readonly code: PermissionCode;
  readonly label: string;
  readonly module: string;
  readonly description: string;
}

export interface Role {
  readonly id: EntityId;
  readonly code: RoleCode;
  readonly name: string;
  readonly description: string;
  readonly permissions: ReadonlyArray<PermissionCode>;
  readonly system: boolean;
}

export interface Employee {
  readonly id: EntityId;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly roleId: EntityId;
  readonly roleCode: RoleCode;
  readonly unitIds: ReadonlyArray<EntityId>;
  readonly status: EmployeeStatus;
  readonly lastAccessAt?: IsoDateTime;
  readonly createdAt: IsoDateTime;
}

export type NotificationType =
  | "NEW_ORDER"
  | "PAYMENT_APPROVED"
  | "PAYMENT_FAILED"
  | "ORDER_DELAYED"
  | "RESERVATION_CREATED"
  | "RESERVATION_CANCELED"
  | "LOW_STOCK"
  | "PRODUCT_OUT_OF_STOCK"
  | "DELIVERY_DELAYED"
  | "INTEGRATION_FAILED";
export type AlertPriority = "INFO" | "WARNING" | "CRITICAL";

export interface AdminNotification {
  readonly id: EntityId;
  readonly type: NotificationType;
  readonly priority: AlertPriority;
  readonly title: string;
  readonly message: string;
  readonly createdAt: IsoDateTime;
  readonly readAt?: IsoDateTime;
  readonly unitId?: EntityId;
  readonly relatedEntity?: EntityReference;
}

export interface AuditLog {
  readonly id: EntityId;
  readonly employeeId?: EntityId;
  readonly employeeName: string;
  readonly action: string;
  readonly entityType: string;
  readonly entityId: EntityId;
  readonly occurredAt: IsoDateTime;
  readonly ipAddress?: string;
  readonly before?: Readonly<Record<string, unknown>>;
  readonly after?: Readonly<Record<string, unknown>>;
  readonly description: string;
}

export type DashboardPeriod = "TODAY" | "YESTERDAY" | "LAST_7_DAYS" | "LAST_30_DAYS" | "THIS_MONTH" | "CUSTOM";
export type MetricTrend = "UP" | "DOWN" | "STABLE";
export type DashboardMetricKey =
  | "GROSS_REVENUE"
  | "NET_REVENUE"
  | "ORDERS"
  | "CANCELED_ORDERS"
  | "AVERAGE_TICKET"
  | "CUSTOMERS"
  | "NEW_CUSTOMERS"
  | "RESERVATIONS"
  | "CANCELLATION_RATE"
  | "CONVERSION_RATE"
  | "AVERAGE_PREPARATION_TIME"
  | "AVERAGE_DELIVERY_TIME";

export interface MetricComparison {
  readonly percentage: number;
  readonly trend: MetricTrend;
  readonly accessibleText: string;
}

export interface DashboardMetric {
  readonly key: DashboardMetricKey;
  readonly label: string;
  readonly value: number;
  readonly format: "CURRENCY" | "NUMBER" | "PERCENTAGE" | "DURATION";
  readonly comparison: MetricComparison;
}

export interface OperationalStatusCard {
  readonly id: string;
  readonly label: string;
  readonly value: number;
  readonly priority: AlertPriority;
  readonly href: string;
}

export interface ChartPoint {
  readonly key: string;
  readonly label: string;
  readonly value: number;
  readonly secondaryValue?: number;
}

export interface ChartSeries {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly points: ReadonlyArray<ChartPoint>;
}

export type ChartKind = "LINE" | "BAR" | "AREA" | "DONUT" | "HORIZONTAL_BAR";

export interface DashboardChart {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly kind: ChartKind;
  readonly valueFormat: "CURRENCY" | "NUMBER" | "PERCENTAGE";
  readonly series: ReadonlyArray<ChartSeries>;
  readonly accessibleSummary: string;
}

export interface DashboardAlert {
  readonly id: EntityId;
  readonly priority: AlertPriority;
  readonly title: string;
  readonly description: string;
  readonly createdAt: IsoDateTime;
  readonly relatedEntity?: EntityReference;
}

export interface DashboardFilters extends UnitScopedFilter {
  readonly period: DashboardPeriod;
  readonly customRange?: DateRange;
}

export interface DashboardSnapshot {
  readonly generatedAt: IsoDateTime;
  readonly mode: DataMode;
  readonly filters: DashboardFilters;
  readonly metrics: ReadonlyArray<DashboardMetric>;
  readonly operationalStatuses: ReadonlyArray<OperationalStatusCard>;
  readonly charts: ReadonlyArray<DashboardChart>;
  readonly alerts: ReadonlyArray<DashboardAlert>;
  readonly recentOrders: ReadonlyArray<Order>;
}

export type SearchEntityType = "ORDER" | "CUSTOMER" | "PRODUCT" | "RESERVATION" | "PAYMENT";

export interface GlobalSearchResult extends EntityReference {
  readonly entityType: SearchEntityType;
  readonly description: string;
  readonly keywords: ReadonlyArray<string>;
}

export interface ReportFilters extends UnitScopedFilter {
  readonly range: DateRange;
  readonly fulfillmentTypes?: ReadonlyArray<FulfillmentType>;
  readonly orderStatuses?: ReadonlyArray<OrderStatus>;
  readonly paymentMethods?: ReadonlyArray<PaymentMethod>;
  readonly categoryIds?: ReadonlyArray<EntityId>;
  readonly productIds?: ReadonlyArray<EntityId>;
}

export interface ReportSummary {
  readonly grossRevenue: number;
  readonly netRevenue: number;
  readonly totalOrders: number;
  readonly averageTicket: number;
  readonly totalDiscounts: number;
  readonly totalDeliveryFees: number;
}

export interface ReportResult {
  readonly generatedAt: IsoDateTime;
  readonly filters: ReportFilters;
  readonly summary: ReportSummary;
  readonly charts: ReadonlyArray<DashboardChart>;
}

export interface GeneralSettings {
  readonly businessName: string;
  readonly logoUrl?: string;
  readonly phone: string;
  readonly email: string;
  readonly instagram?: string;
  readonly locale: "pt-BR";
  readonly timezone: string;
}

export interface OrderSettings {
  readonly acceptingOrders: boolean;
  readonly automaticConfirmation: boolean;
  readonly minimumOrder: number;
  readonly estimatedPreparationMinutes: number;
  readonly pickupEnabled: boolean;
  readonly deliveryEnabled: boolean;
  readonly scheduledOrdersEnabled: boolean;
}

export interface PaymentSettings {
  readonly pixEnabled: boolean;
  readonly cashEnabled: boolean;
  readonly cardOnDeliveryEnabled: boolean;
  readonly providerConfigured: boolean;
}

export interface ReservationSettings {
  readonly enabled: boolean;
  readonly minimumAdvanceMinutes: number;
  readonly defaultDurationMinutes: number;
  readonly maximumPartySize: number;
  readonly depositRequired: boolean;
}

export interface DeliverySettings {
  readonly defaultFee: number;
  readonly estimatedMinutes: number;
  readonly minimumOrder: number;
}

export interface NotificationSettings {
  readonly emailEnabled: boolean;
  readonly whatsappEnabled: boolean;
  readonly smsEnabled: boolean;
  readonly internalEnabled: boolean;
}

export interface PrivacySettings {
  readonly policyUrl?: string;
  readonly retentionDays: number;
  readonly marketingConsentRequired: boolean;
  readonly lgpdContactEmail: string;
}

export interface SecuritySettings {
  readonly sessionDurationMinutes: number;
  readonly twoFactorAvailable: boolean;
  readonly maximumLoginAttempts: number;
  readonly passwordChangeAvailable: boolean;
}

export interface AdminSettings {
  readonly general: GeneralSettings;
  readonly orders: OrderSettings;
  readonly payments: PaymentSettings;
  readonly reservations: ReservationSettings;
  readonly delivery: DeliverySettings;
  readonly notifications: NotificationSettings;
  readonly privacy: PrivacySettings;
  readonly security: SecuritySettings;
}
