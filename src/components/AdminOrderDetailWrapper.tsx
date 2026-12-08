"use client";

import AdminShell from "@/components/AdminShell";
import AdminOrderDetailClient from "@/components/AdminOrderDetailClient";

export default function AdminOrderDetailWrapper({
  orderId,
}: {
  orderId: string;
}) {
  return (
    <AdminShell>
      {(token, handleUnauthorized) => (
        <AdminOrderDetailClient
          orderId={orderId}
          token={token}
          onUnauthorized={handleUnauthorized}
        />
      )}
    </AdminShell>
  );
}
