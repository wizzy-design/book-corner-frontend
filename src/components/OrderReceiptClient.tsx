"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Package,
  RefreshCw,
} from "lucide-react";
import type { Order, OrderStatus } from "@/models/order";
import { ApiError, verifyOrderPayment } from "@/lib/api";
import { loadOrderReceipt, saveOrderReceipt } from "@/lib/orderStorage";
import { formatPrice } from "@/utils";

interface OrderReceiptClientProps {
  orderId: string;
  reference?: string;
}

const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

function getStatusBadgeClass(status: string): string {
  switch (status) {
    case "confirmed":
    case "delivered":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
    case "out_for_delivery":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
    case "cancelled":
      return "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20";
    default:
      return "bg-surface-muted text-ink-secondary ring-1 ring-border-subtle";
  }
}

function getPaymentBadgeClass(paymentStatus: string): string {
  switch (paymentStatus) {
    case "paid":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20";
    case "failed":
      return "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20";
    default:
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20";
  }
}

export default function OrderReceiptClient({
  orderId,
  reference,
}: OrderReceiptClientProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isVerifying, setIsVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const runVerification = useCallback(async () => {
    setIsVerifying(true);
    setErrorMessage(null);
    try {
      const verified = await verifyOrderPayment(orderId, reference);
      setOrder(verified);
      saveOrderReceipt(verified);
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage(
          "Could not verify payment right now. Please try again in a moment."
        );
      }
    } finally {
      setIsVerifying(false);
      setIsLoading(false);
    }
  }, [orderId, reference]);

  useEffect(() => {
    const cached = loadOrderReceipt(orderId);
    if (cached) {
      setOrder(cached);
    }

    if (reference || !cached) {
      void runVerification();
    } else {
      setIsLoading(false);
    }
  }, [orderId, reference, runVerification]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-border-subtle bg-surface-card p-10 text-center shadow-xs">
        <Loader2
          className="mx-auto h-8 w-8 animate-spin text-brand-pink-dark"
          aria-hidden="true"
        />
        <h1 className="mt-4 font-serif text-2xl text-ink">
          {reference ? "Verifying your Paystack payment..." : "Loading order receipt..."}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Order #{orderId}
        </p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="mx-auto max-w-lg rounded-3xl border border-border-subtle bg-surface-card p-10 text-center shadow-xs">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
          <AlertCircle className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-2xl text-ink">Order receipt unavailable</h1>
        <p className="mt-2 text-sm text-ink-muted">
          {errorMessage ||
            `We couldn't load details for order #${orderId} on this device.`}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={runVerification}
            disabled={isVerifying}
            className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-background px-5 py-2.5 text-xs font-semibold text-ink transition hover:bg-surface-muted"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isVerifying ? "animate-spin" : ""}`} />
            <span>Retry Lookup</span>
          </button>
          <Link
            href="/#catalog"
            className="inline-flex items-center rounded-full bg-brand-pink-dark px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-brand-pink-dark/90"
          >
            Back to Shelf
          </Link>
        </div>
      </div>
    );
  }

  const isPaystackPending =
    order.payment_method === "paystack" && order.payment_status !== "paid";
  const statusLabel = ORDER_STATUS_LABELS[order.status] ?? order.status;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-800"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-hidden="true" />
            <div>
              <p className="font-semibold">Verification notice</p>
              <p className="mt-0.5 text-rose-700">{errorMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={runVerification}
            disabled={isVerifying}
            className="shrink-0 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-3xl border border-border-subtle bg-surface-card p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                order.payment_status === "paid" || order.payment_method === "pay_on_delivery"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-amber-50 text-amber-600"
              }`}
            >
              {order.payment_status === "paid" || order.payment_method === "pay_on_delivery" ? (
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              ) : (
                <Clock className="h-6 w-6" aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-brand-pink-dark">
                Order #{order.id}
              </p>
              <h1 className="mt-0.5 font-serif text-2xl sm:text-3xl text-ink">
                {order.payment_status === "paid"
                  ? "Payment confirmed!"
                  : order.payment_method === "pay_on_delivery"
                    ? "Order received!"
                    : "Order placed — awaiting payment"}
              </h1>
              {order.created_at && (
                <p className="mt-1 text-xs text-ink-muted">
                  Placed on{" "}
                  {new Date(order.created_at).toLocaleString(undefined, {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(
                order.status
              )}`}
            >
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              {statusLabel}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${getPaymentBadgeClass(
                order.payment_status
              )}`}
            >
              Payment: {order.payment_status}
            </span>
          </div>
        </div>

        {isPaystackPending && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
            <span>
              Completed your Paystack transfer or card payment? Click verify to refresh your receipt.
            </span>
            <button
              type="button"
              onClick={runVerification}
              disabled={isVerifying}
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-600 px-4 py-1.5 font-semibold text-white transition hover:bg-amber-700 disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isVerifying ? "animate-spin" : ""}`} />
              <span>{isVerifying ? "Verifying..." : "Verify Payment"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Details & Items */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-5 rounded-3xl border border-border-subtle bg-surface-card p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <MapPin className="h-4 w-4 text-brand-pink-dark" aria-hidden="true" />
            <h2>Delivery Details</h2>
          </div>

          <dl className="space-y-3 text-xs">
            <div>
              <dt className="text-ink-subtle">Recipient</dt>
              <dd className="mt-0.5 font-medium text-ink">{order.customer_name}</dd>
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
              <dt className="text-ink-subtle">Payment Method</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {order.payment_method === "paystack"
                  ? "Paystack"
                  : "Pay on Delivery"}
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
            <h2 className="font-serif text-xl text-ink mb-4">Items Ordered</h2>

            <ul className="divide-y divide-border-subtle">
              {(order.items ?? []).map((item, idx) => {
                const unitPrice = item.unit_price ?? 0;
                const lineTotal = unitPrice * item.quantity;
                return (
                  <li
                    key={item.id ?? `${item.book_id}-${idx}`}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0"
                  >
                    <div className="min-w-0">
                      <Link
                        href={`/books/${item.book_id}`}
                        className="block truncate text-sm font-semibold text-ink hover:text-brand-pink-dark transition"
                      >
                        {item.book_title || `Book #${item.book_id}`}
                      </Link>
                      <p className="text-xs text-ink-muted">
                        Qty: {item.quantity}
                        {unitPrice > 0 ? ` × ${formatPrice(unitPrice)}` : ""}
                      </p>
                    </div>

                    {unitPrice > 0 && (
                      <span className="shrink-0 text-sm font-bold text-ink">
                        {formatPrice(lineTotal)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6 border-t border-border-subtle pt-4 flex items-baseline justify-between">
            <span className="text-sm font-semibold text-ink-secondary">Order Total</span>
            <span className="text-2xl font-extrabold text-brand-gold">
              {formatPrice(order.total)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-center pt-2">
        <Link
          href="/#catalog"
          className="inline-flex items-center rounded-full bg-ink px-6 py-3 text-xs font-semibold text-white transition hover:bg-ink/90"
        >
          Continue Browsing Shelf
        </Link>
      </div>
    </div>
  );
}
