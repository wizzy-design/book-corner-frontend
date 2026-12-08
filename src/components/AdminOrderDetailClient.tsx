"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Check, Loader2, MapPin } from "lucide-react";
import type { Order, OrderStatus } from "@/models/order";
import { ApiError, adminGetOrderById, adminUpdateOrderStatus } from "@/lib/api";
import { formatPrice } from "@/utils";

interface AdminOrderDetailClientProps {
  orderId: string;
  token: string;
  onUnauthorized: () => void;
}

const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminOrderDetailClient({
  orderId,
  token,
  onUnauthorized,
}: AdminOrderDetailClientProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    adminGetOrderById(orderId, token)
      .then((data) => {
        if (!active) return;
        setOrder(data);
        setErrorMessage(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized();
          return;
        }
        setErrorMessage(
          err instanceof ApiError
            ? err.message
            : "Failed to load order details.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId, token, onUnauthorized]);

  const handleStatusChange = async (nextStatus: OrderStatus) => {
    if (!order) return;
    setIsUpdating(true);
    setSavedNotice(false);
    setErrorMessage(null);
    try {
      const updated = await adminUpdateOrderStatus(order.id, nextStatus, token);
      if (updated && typeof updated.payment_status === "string") {
        setOrder((prev) => (prev ? { ...prev, ...updated } : updated));
      } else {
        const refreshed = await adminGetOrderById(order.id, token).catch(
          () => null,
        );
        setOrder(
          (prev) =>
            refreshed ??
            (prev ? { ...prev, status: updated?.status ?? nextStatus } : prev),
        );
      }
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Could not update order status.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center rounded-3xl border border-border-subtle bg-surface-card py-24">
        <Loader2 className="h-6 w-6 animate-spin text-brand-pink-dark" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="rounded-3xl border border-border-subtle bg-surface-card p-10 text-center">
        <p className="font-serif text-xl text-ink">Order not found</p>
        {errorMessage && (
          <p className="mt-2 text-xs text-rose-600">{errorMessage}</p>
        )}
        <Link
          href="/admin/orders"
          className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-ink px-5 py-2 text-xs font-semibold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Orders</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink hover:bg-surface-muted"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Orders</span>
          </Link>
          <h1 className="font-serif text-3xl text-ink">Order #{order.id}</h1>
        </div>

        <div className="flex items-center gap-2.5">
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
          )}
          <select
            value={order.status}
            disabled={isUpdating}
            onChange={(e) => handleStatusChange(e.target.value as OrderStatus)}
            aria-label="Update order status"
            className="rounded-xl border border-border-subtle bg-surface-card px-3.5 py-2 text-xs font-semibold text-ink focus:border-brand-pink-dark focus:outline-none disabled:opacity-50"
          >
            {ORDER_STATUSES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-5 rounded-3xl border border-border-subtle bg-surface-card p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <MapPin className="h-4 w-4 text-brand-pink-dark" />
            <h2>Customer &amp; Payment</h2>
          </div>

          <dl className="space-y-3 text-xs">
            <div>
              <dt className="text-ink-subtle">Customer</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {order.customer_name}
              </dd>
            </div>
            <div>
              <dt className="text-ink-subtle">Email</dt>
              <dd className="mt-0.5 font-medium text-ink">{order.email}</dd>
            </div>
            <div>
              <dt className="text-ink-subtle">Phone</dt>
              <dd className="mt-0.5 font-medium text-ink">{order.phone}</dd>
            </div>
            <div>
              <dt className="text-ink-subtle">Address</dt>
              <dd className="mt-0.5 font-medium text-ink whitespace-pre-line">
                {order.address}
              </dd>
            </div>
            <div>
              <dt className="text-ink-subtle">Payment</dt>
              <dd className="mt-0.5 font-medium text-ink capitalize">
                {order.payment_method === "paystack"
                  ? "Paystack"
                  : "Pay on Delivery"}{" "}
                · {order.payment_status}
              </dd>
            </div>
            {order.note && (
              <div>
                <dt className="text-ink-subtle">Note</dt>
                <dd className="mt-0.5 font-medium text-ink">{order.note}</dd>
              </div>
            )}
          </dl>
        </div>

        <div className="md:col-span-7 rounded-3xl border border-border-subtle bg-surface-card p-6 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="font-serif text-xl text-ink mb-4">Line Items</h2>
            <ul className="divide-y divide-border-subtle">
              {(order.items ?? []).map((item, idx) => {
                const unitPrice = item.unit_price ?? 0;
                return (
                  <li
                    key={item.id ?? `${item.book_id}-${idx}`}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">
                        {item.book_title || `Book #${item.book_id}`}
                      </p>
                      <p className="text-xs text-ink-muted">
                        Qty: {item.quantity}
                        {unitPrice > 0 ? ` × ${formatPrice(unitPrice)}` : ""}
                      </p>
                    </div>
                    {unitPrice > 0 && (
                      <span className="shrink-0 text-sm font-bold text-ink">
                        {formatPrice(unitPrice * item.quantity)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 border-t border-border-subtle pt-4 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-ink-secondary">
              Total
            </span>
            <span className="text-2xl font-extrabold text-brand-gold">
              {formatPrice(order.total)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
