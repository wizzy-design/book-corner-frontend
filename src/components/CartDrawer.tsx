"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X, ShoppingBag, Trash2, ArrowRight, Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/utils";
import BookCoverImage from "./BookCoverImage";

export default function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-[visibility] duration-300 ${
        isDrawerOpen ? "visible" : "invisible pointer-events-none"
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isDrawerOpen}
      aria-labelledby="cart-drawer-title"
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-ink/40 backdrop-blur-xs transition-opacity duration-300 ease-out ${
          isDrawerOpen ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside
        className={`relative z-10 flex h-full w-full max-w-md flex-col border-l border-border-subtle bg-surface-card shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-brand-pink-dark" aria-hidden="true" />
            <h2 id="cart-drawer-title" className="font-serif text-xl text-ink">
              Your Basket{" "}
              <span className="text-sm font-sans font-medium text-ink-muted">
                ({totalItems})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-full p-1.5 text-ink-muted transition hover:bg-surface-muted hover:text-ink"
            aria-label="Close basket"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand-pink text-brand-pink-dark">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </div>
              <p className="font-serif text-lg text-ink">Your basket is empty</p>
              <p className="mt-1 text-sm text-ink-muted max-w-xs">
                Explore our shelf and add books you&apos;d like delivered or reserved for pickup.
              </p>
              <Link
                href="/#catalog"
                onClick={closeDrawer}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-ink/90"
              >
                Browse Shelf
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.bookId}
                  className="flex gap-4 rounded-2xl border border-border-subtle bg-background p-3.5"
                >
                  <Link
                    href={`/books/${item.bookId}`}
                    onClick={closeDrawer}
                    className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-pink"
                  >
                    <BookCoverImage
                      src={item.imageUrl}
                      alt={item.title}
                      sizes="56px"
                      className="object-cover"
                      fallbackText=""
                      iconClassName="h-5 w-5 text-ink-muted"
                      fallbackClassName="flex h-full w-full items-center justify-center bg-brand-pink"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/books/${item.bookId}`}
                          onClick={closeDrawer}
                          className="block truncate text-sm font-semibold text-ink hover:text-brand-pink-dark transition"
                        >
                          {item.title}
                        </Link>
                        <p className="truncate text-xs text-ink-muted">{item.author}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(item.bookId)}
                        className="rounded-lg p-1 text-ink-subtle transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${item.title} from basket`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-border-subtle bg-surface-card p-0.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted transition"
                          aria-label={`Decrease quantity of ${item.title}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold text-ink">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                          className="flex h-6 w-6 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted disabled:opacity-40 transition"
                          aria-label={`Increase quantity of ${item.title}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-bold text-brand-gold">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border-subtle bg-surface-muted/40 px-6 py-5">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-sm text-ink-secondary">Subtotal</span>
              <span className="text-xl font-extrabold text-ink">
                {formatPrice(subtotal)}
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={closeDrawer}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-pink-dark px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-pink-dark/90 active:scale-[0.99]"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
