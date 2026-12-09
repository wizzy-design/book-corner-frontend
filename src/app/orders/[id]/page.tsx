import { Suspense } from "react";
import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import OrderReceiptClient from "@/components/OrderReceiptClient";

export const metadata: Metadata = {
  title: "Order Receipt",
  description: "View your Book Corner order receipt and payment status.",
  robots: {
    index: false,
    follow: false,
  },
};

interface OrderPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reference?: string; trxref?: string }>;
}

async function OrderReceiptContent({ params, searchParams }: OrderPageProps) {
  const { id } = await params;
  const { reference, trxref } = await searchParams;
  const resolvedReference = reference || trxref;

  return <OrderReceiptClient orderId={id} reference={resolvedReference} />;
}

function OrderReceiptSkeleton() {
  return (
    <div className="mx-auto max-w-3xl animate-pulse space-y-6">
      <div className="h-36 rounded-3xl border border-border-subtle bg-surface-card" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-5 h-64 rounded-3xl border border-border-subtle bg-surface-card" />
        <div className="md:col-span-7 h-64 rounded-3xl border border-border-subtle bg-surface-card" />
      </div>
    </div>
  );
}

export default function OrderReceiptPage({
  params,
  searchParams,
}: OrderPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-bookshop-pattern text-foreground">
      <Navbar showBackToCatalog />

      <main className="flex-1 flex flex-col py-10 sm:py-16">
        <div className="site-container my-auto">
          <Suspense fallback={<OrderReceiptSkeleton />}>
            <OrderReceiptContent params={params} searchParams={searchParams} />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
