"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import type { Order, OrderStatus } from "@/models/order";
import { ApiError, adminGetOrders, adminUpdateOrderStatus } from "@/lib/api";
import { formatPrice } from "@/utils";

interface AdminOrdersManagerProps {
  token: string;
  onUnauthorized: () => void;
}

const ORDER_STATUSES: { value: "" | OrderStatus; label: string }[] = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

const PAGE_LIMIT = 15;

export default function AdminOrdersManager({
  token,
  onUnauthorized,
}: AdminOrdersManagerProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<"" | OrderStatus>("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    adminGetOrders(
      {
        page,
        limit: PAGE_LIMIT,
        ...(statusFilter ? { status: statusFilter } : {}),
      },
      token,
    )
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : [];
        setOrders(list);
        setTotal(res?.meta?.total ?? list.length);
        setErrorMessage(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized();
          return;
        }
        setErrorMessage(
          err instanceof ApiError ? err.message : "Failed to load orders.",
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, statusFilter, token, onUnauthorized]);

  const handleStatusChange = async (
    orderId: number,
    nextStatus: OrderStatus,
  ) => {
    setUpdatingOrderId(orderId);
    setErrorMessage(null);
    try {
      const updated = await adminUpdateOrderStatus(orderId, nextStatus, token);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: updated?.status ?? nextStatus }
            : o,
        ),
      );
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Failed to update order status.",
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));
  const selectedStatusLabel =
    ORDER_STATUSES.find((s) => s.value === statusFilter)?.label ?? statusFilter;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink">Customer Orders</h1>
          <p className="mt-1 text-xs text-ink-muted">
            Track payments and update fulfillment status.
          </p>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {ORDER_STATUSES.map((s) => {
          const active = statusFilter === s.value;
          return (
            <button
              key={s.value || "all"}
              type="button"
              onClick={() => {
                setStatusFilter(s.value);
                setPage(1);
              }}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-brand-pink-dark text-white"
                  : "border border-border-subtle bg-surface-card text-ink-secondary hover:border-ink/40"
              }`}
            >
              {s.label}
            </button>
          );
        })}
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

      {isLoading ? (
        <div className="flex items-center justify-center rounded-3xl border border-border-subtle bg-surface-card py-20">
          <Loader2 className="h-6 w-6 animate-spin text-brand-pink-dark" />
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-border-subtle bg-surface-card p-12 text-center">
          <p className="font-serif text-xl text-ink">No orders found</p>
          <p className="mt-1 text-xs text-ink-muted">
            {statusFilter
              ? `No orders with status "${selectedStatusLabel}".`
              : "Customer orders will appear here once placed."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border-subtle bg-surface-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-surface-muted/40 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Order</th>
                  <th className="px-4 py-3.5">Customer</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Total</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-surface-muted/20">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-semibold text-ink">#{order.id}</p>
                      {order.created_at && (
                        <p className="text-[11px] text-ink-muted">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-ink">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-ink-muted">{order.phone}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <p className="font-medium text-ink">
                        {order.payment_method === "paystack"
                          ? "Paystack"
                          : "Pay on Delivery"}
                      </p>
                      <span
                        className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${
                          order.payment_status === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : order.payment_status === "failed"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {order.payment_status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-brand-gold whitespace-nowrap">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={order.status}
                        disabled={updatingOrderId === order.id}
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value as OrderStatus,
                          )
                        }
                        aria-label={`Order ${order.id} status`}
                        className="rounded-xl border border-border-subtle bg-background px-2.5 py-1.5 text-xs font-medium text-ink focus:border-brand-pink-dark focus:outline-none disabled:opacity-50"
                      >
                        {ORDER_STATUSES.filter((s) => s.value !== "").map(
                          (s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ),
                        )}
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 rounded-full border border-border-subtle px-3 py-1.5 text-xs font-semibold text-ink transition hover:bg-surface-muted"
                      >
                        <span>View</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-full border border-border-subtle bg-surface-card px-4 py-1.5 font-medium text-ink disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-full border border-border-subtle bg-surface-card px-4 py-1.5 font-medium text-ink disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
