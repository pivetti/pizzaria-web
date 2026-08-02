import type { ConfirmedOrder, OrderDraft } from "../types/order";
export const DRAFT_KEY = "chefia-order-draft-v1";
export const CONFIRMED_KEY = "chefia-confirmed-order-v1";
export function loadDraft(): OrderDraft | null { try { const value = localStorage.getItem(DRAFT_KEY); return value ? JSON.parse(value) as OrderDraft : null; } catch { localStorage.removeItem(DRAFT_KEY); return null; } }
export function saveDraft(draft: OrderDraft) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* Storage indisponível: o fluxo segue em memória. */ } }
export function clearDraft() { localStorage.removeItem(DRAFT_KEY); }
export function saveConfirmedOrder(order: ConfirmedOrder) { localStorage.setItem(CONFIRMED_KEY, JSON.stringify(order)); }
export function loadConfirmedOrder(): ConfirmedOrder | null { try { const value = localStorage.getItem(CONFIRMED_KEY); return value ? JSON.parse(value) as ConfirmedOrder : null; } catch { return null; } }
