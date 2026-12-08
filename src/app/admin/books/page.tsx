"use client";

import AdminShell from "@/components/AdminShell";
import AdminBooksManager from "@/components/AdminBooksManager";

export default function AdminBooksPage() {
  return (
    <AdminShell>
      {(token, handleUnauthorized) => (
        <AdminBooksManager token={token} onUnauthorized={handleUnauthorized} />
      )}
    </AdminShell>
  );
}
