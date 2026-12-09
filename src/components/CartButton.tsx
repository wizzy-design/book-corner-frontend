"use client";

import { ShoppingCart } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CartButton() {
  const { totalItems, isHydrated, openDrawer } = useCart();
  const hasItems = isHydrated && totalItems > 0;

  return (
    <button
      type="button"
      onClick={openDrawer}
      className={`group relative inline-flex h-9 w-9 items-center justify-center rounded-full transition active:scale-95 ${
        hasItems
          ? "bg-ink text-white shadow-xs hover:bg-ink/90"
          : "border border-border-subtle bg-surface-card text-ink hover:border-ink/40 hover:bg-surface-muted/50"
      }`}
      aria-label={`Open basket${hasItems ? ` (${totalItems} items)` : ""}`}
      title="Basket"
    >
      <ShoppingCart
        className={`h-4 w-4 transition-transform duration-200 group-hover:scale-110 ${hasItems ? "text-brand-pink" : "text-brand-pink-dark"}`}
        aria-hidden="true"
      />
      {hasItems && (
        <span className="absolute top-0 right-0 translate-x-1/4 -translate-y-1/4 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-pink-dark px-1 text-[10px] font-bold text-white ring-2 ring-surface-card">
          {totalItems}
        </span>
      )}
    </button>
  );
}
