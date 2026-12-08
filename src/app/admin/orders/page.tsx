"use client";

import AdminShell from "@/components/AdminShell";
import AdminOrdersManager from "@/components/AdminOrdersManager";

export default function AdminOrdersPage() {
  return (
    <AdminShell>
      {(token, handleUnauthorized) => (
        <AdminOrdersManager token={token} onUnauthorized={handleUnauthorized} />
      )}
    </AdminShell>
  );
}
