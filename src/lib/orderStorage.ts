import type { Order } from "@/models/order";

const ORDER_STORAGE_PREFIX = "bookcorner_order_";

export function saveOrderReceipt(order: Order): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      `${ORDER_STORAGE_PREFIX}${order.id}`,
      JSON.stringify(order)
    );
  } catch {
    // Ignore storage quota errors
  }
}

export function loadOrderReceipt(id: number | string): Order | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(`${ORDER_STORAGE_PREFIX}${id}`);
    if (!raw) return null;
    return JSON.parse(raw) as Order;
  } catch {
    return null;
  }
}
