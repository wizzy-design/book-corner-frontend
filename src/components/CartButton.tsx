"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CartButton() {
  const { totalItems, isHydrated, openDrawer } = useCart();

  return (
    <button
      type="button"
      onClick={openDrawer}
      className="relative inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40 hover:bg-surface-muted/50"
      aria-label={`Open basket${isHydrated && totalItems > 0 ? ` (${totalItems} items)` : ""}`}
    >
      <ShoppingBag className="h-3.5 w-3.5 text-brand-pink-dark" aria-hidden="true" />
      <span>Basket</span>
      {isHydrated && totalItems > 0 && (
        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-pink-dark px-1 text-[10px] font-bold text-white">
          {totalItems}
        </span>
      )}
    </button>
  );
}
