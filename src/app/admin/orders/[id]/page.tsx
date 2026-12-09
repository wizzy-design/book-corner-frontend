import { Suspense } from "react";
import AdminOrderDetailWrapper from "@/components/AdminOrderDetailWrapper";

interface AdminOrderDetailPageProps {
  params: Promise<{ id: string }>;
}

async function AdminOrderDetailContent({ params }: AdminOrderDetailPageProps) {
  const { id } = await params;
  return <AdminOrderDetailWrapper orderId={id} />;
}

export default function AdminOrderDetailPage({
  params,
}: AdminOrderDetailPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bookshop-pattern text-sm text-ink-muted">
          Loading order...
        </div>
      }
    >
      <AdminOrderDetailContent params={params} />
    </Suspense>
  );
}
