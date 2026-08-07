import type { ConfirmedOrder, Customer, DeliveryAddress } from "../types/order";

export const SAVED_DETAILS_KEY = "chefia-order-recipient-v2";

// Chaves antigas mantidas apenas para migrar e remover dados já persistidos.
export const CUSTOMER_KEY = "chefia-order-customer-v1";
export const DRAFT_KEY = "chefia-order-draft-v1";
export const CONFIRMED_KEY = "chefia-confirmed-order-v1";

const CONFIRMED_SESSION_KEY = "chefia-confirmed-order-session-v1";
let pendingConfirmedOrder: ConfirmedOrder | null = null;

export type SavedOrderDetails = {
  customer: Customer;
  deliveryAddress: DeliveryAddress;
};

const emptyCustomer = (): Customer => ({ name: "", phone: "", email: "" });
const emptyAddress = (): DeliveryAddress => ({
  cep: "",
  street: "",
  number: "",
  complement: "",
  neighborhood: "",
  city: "",
  state: "",
  reference: "",
});

function asCustomer(value: unknown): Customer | null {
  if (!value || typeof value !== "object") return null;

  const candidate = value as Partial<Record<keyof Customer, unknown>>;
  return {
    name: typeof candidate.name === "string" ? candidate.name : "",
    phone: typeof candidate.phone === "string" ? candidate.phone : "",
    email: typeof candidate.email === "string" ? candidate.email : "",
  };
}

function asDeliveryAddress(value: unknown): DeliveryAddress | null {
  if (!value || typeof value !== "object") return null;

  const candidate = value as Partial<Record<keyof DeliveryAddress, unknown>>;
  return {
    cep: typeof candidate.cep === "string" ? candidate.cep : "",
    street: typeof candidate.street === "string" ? candidate.street : "",
    number: typeof candidate.number === "string" ? candidate.number : "",
    complement: typeof candidate.complement === "string" ? candidate.complement : "",
    neighborhood: typeof candidate.neighborhood === "string" ? candidate.neighborhood : "",
    city: typeof candidate.city === "string" ? candidate.city : "",
    state: typeof candidate.state === "string" ? candidate.state : "",
    reference: typeof candidate.reference === "string" ? candidate.reference : "",
  };
}

function asSavedDetails(value: unknown): SavedOrderDetails | null {
  if (!value || typeof value !== "object") return null;

  const candidate = value as { customer?: unknown; deliveryAddress?: unknown };
  return {
    customer: asCustomer(candidate.customer) ?? emptyCustomer(),
    deliveryAddress: asDeliveryAddress(candidate.deliveryAddress) ?? emptyAddress(),
  };
}

function readJson(storage: Storage, key: string): unknown {
  try {
    const value = storage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    try {
      storage.removeItem(key);
    } catch {
      // Storage indisponível: nada a limpar.
    }
    return null;
  }
}

function removeLegacyPersistentOrderData() {
  try {
    localStorage.removeItem(CUSTOMER_KEY);
    localStorage.removeItem(DRAFT_KEY);
    localStorage.removeItem(CONFIRMED_KEY);
  } catch {
    // Storage indisponível: o fluxo segue em memória.
  }
}

function hasSavedValue(details: SavedOrderDetails) {
  return [...Object.values(details.customer), ...Object.values(details.deliveryAddress)].some((value) => value.trim());
}

function persistSavedDetails(details: SavedOrderDetails) {
  try {
    if (!hasSavedValue(details)) {
      localStorage.removeItem(SAVED_DETAILS_KEY);
      return localStorage.getItem(SAVED_DETAILS_KEY) === null;
    }

    const serialized = JSON.stringify(details);
    localStorage.setItem(SAVED_DETAILS_KEY, serialized);
    return localStorage.getItem(SAVED_DETAILS_KEY) === serialized;
  } catch {
    return false;
  }
}

export function loadSavedDetails(): SavedOrderDetails | null {
  const savedDetails = asSavedDetails(readJson(localStorage, SAVED_DETAILS_KEY));
  const legacyCustomer = asCustomer(readJson(localStorage, CUSTOMER_KEY));
  const legacyDraft = readJson(localStorage, DRAFT_KEY) as
    | { customer?: unknown; deliveryAddress?: unknown }
    | null;

  const details: SavedOrderDetails = {
    customer: savedDetails?.customer ?? legacyCustomer ?? asCustomer(legacyDraft?.customer) ?? emptyCustomer(),
    deliveryAddress:
      savedDetails?.deliveryAddress ?? asDeliveryAddress(legacyDraft?.deliveryAddress) ?? emptyAddress(),
  };

  if (!hasSavedValue(details)) {
    try {
      localStorage.removeItem(SAVED_DETAILS_KEY);
    } catch {
      // Storage indisponível: nada a limpar.
    }
    removeLegacyPersistentOrderData();
    return null;
  }

  saveSavedDetails(details.customer, details.deliveryAddress);
  return details;
}

export function saveSavedDetails(customer: Customer, deliveryAddress: DeliveryAddress) {
  const details: SavedOrderDetails = {
    customer: {
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
    },
    deliveryAddress: {
      cep: deliveryAddress.cep,
      street: deliveryAddress.street,
      number: deliveryAddress.number,
      complement: deliveryAddress.complement,
      neighborhood: deliveryAddress.neighborhood,
      city: deliveryAddress.city,
      state: deliveryAddress.state,
      reference: deliveryAddress.reference,
    },
  };

  if (persistSavedDetails(details)) {
    removeLegacyPersistentOrderData();
    return;
  }

  // Se a primeira gravação falhar por falta de espaço, remova o rascunho
  // completo antigo e tente novamente apenas com os campos permitidos.
  removeLegacyPersistentOrderData();
  persistSavedDetails(details);
}

export function saveConfirmedOrder(order: ConfirmedOrder) {
  pendingConfirmedOrder = order;
  removeLegacyPersistentOrderData();

  try {
    sessionStorage.setItem(CONFIRMED_SESSION_KEY, JSON.stringify(order));
  } catch {
    // O valor em memória ainda atende à navegação imediata para a confirmação.
  }
}

export function loadConfirmedOrder(): ConfirmedOrder | null {
  const inMemoryOrder = pendingConfirmedOrder;
  pendingConfirmedOrder = null;
  removeLegacyPersistentOrderData();

  try {
    const value = sessionStorage.getItem(CONFIRMED_SESSION_KEY);
    sessionStorage.removeItem(CONFIRMED_SESSION_KEY);
    return inMemoryOrder ?? (value ? (JSON.parse(value) as ConfirmedOrder) : null);
  } catch {
    try {
      sessionStorage.removeItem(CONFIRMED_SESSION_KEY);
    } catch {
      // Storage indisponível: nada a limpar.
    }
    return inMemoryOrder;
  }
}
