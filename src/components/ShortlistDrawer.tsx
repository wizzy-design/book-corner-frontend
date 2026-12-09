"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Eye, Heart, ShoppingCart, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { useShortlist, type ShortlistItem } from "@/context/ShortlistContext";
import { formatPrice } from "@/utils";
import BookCoverImage from "./BookCoverImage";

export default function ShortlistDrawer() {
  const {
    items,
    totalItems,
    isDrawerOpen,
    closeDrawer,
    removeBook,
    clearShortlist,
  } = useShortlist();
  const { addItem, items: cartItems, totalItems: cartTotal, openDrawer: openCartDrawer } = useCart();
  const [addedIds, setAddedIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!isDrawerOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen, closeDrawer]);

  const handleAddToCart = (item: ShortlistItem) => {
    if (item.stock <= 0) return;
    addItem(
      {
        id: item.bookId,
        title: item.title,
        author: item.author,
        description: "",
        price: item.price,
        stock: item.stock,
        image_url: item.imageUrl || "",
        status: "published",
        created_at: "",
        updated_at: "",
      },
      1
    );
    setAddedIds((prev) => ({ ...prev, [item.bookId]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [item.bookId]: false }));
    }, 1800);
  };

  const handleOpenCart = () => {
    closeDrawer();
    openCartDrawer();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-[visibility] duration-300 ${
        isDrawerOpen ? "visible" : "invisible pointer-events-none"
      }`}
      role="dialog"
      aria-modal="true"
      aria-hidden={!isDrawerOpen}
      aria-labelledby="shortlist-drawer-title"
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
            <Heart
              className="h-5 w-5 fill-brand-pink-dark text-brand-pink-dark"
              aria-hidden="true"
            />
            <h2 id="shortlist-drawer-title" className="font-serif text-xl text-ink">
              Saved Shortlist{" "}
              <span className="font-sans text-sm font-medium text-ink-muted">
                ({totalItems})
              </span>
            </h2>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-full p-2 text-ink-muted transition hover:bg-surface-muted hover:text-ink"
            aria-label="Close shortlist"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
                <Heart className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-ink">No saved books yet</p>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">
                Swipe right or tap the heart icon in the reading quiz to save books here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const isOutOfStock = item.stock <= 0;
                const justAdded = Boolean(addedIds[item.bookId]);
                const inCartQty =
                  cartItems.find((c) => c.bookId === item.bookId)?.quantity ?? 0;
                return (
                  <div
                    key={item.bookId}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border-subtle bg-surface p-3"
                  >
                    <Link
                      href={`/books/${item.bookId}`}
                      onClick={closeDrawer}
                      className="flex min-w-0 flex-1 items-center gap-3 group"
                    >
                      <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-brand-pink p-1">
                        <BookCoverImage
                          src={item.imageUrl}
                          alt={item.title}
                          sizes="48px"
                          className="object-contain"
                          iconClassName="h-4 w-4"
                          fallbackText=""
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-ink transition group-hover:text-brand-pink-dark">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-ink-muted">
                          By {item.author}
                        </p>
                        <p className="mt-0.5 text-xs font-semibold text-ink">
                          {formatPrice(item.price)}
                          {inCartQty > 0 && (
                            <span className="ml-2 font-medium text-emerald-700">
                              • {inCartQty} in cart
                            </span>
                          )}
                        </p>
                      </div>
                    </Link>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <Link
                        href={`/books/${item.bookId}`}
                        onClick={closeDrawer}
                        aria-label={`View ${item.title}`}
                        title="View book"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle bg-surface-card text-ink-secondary transition hover:border-ink/40 hover:text-ink"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>

                      {!isOutOfStock && (
                        <button
                          type="button"
                          onClick={() => handleAddToCart(item)}
                          aria-label={justAdded ? `${item.title} added to cart` : `Add ${item.title} to cart`}
                          title={justAdded ? "Added to cart" : "Add to cart"}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-white transition active:scale-95 ${
                            justAdded
                              ? "bg-emerald-600"
                              : "bg-brand-pink-dark hover:bg-brand-pink-dark/90"
                          }`}
                        >
                          {justAdded ? (
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => removeBook(item.bookId)}
                        aria-label={`Remove ${item.title} from shortlist`}
                        title="Remove"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="flex items-center justify-between gap-3 border-t border-border-subtle px-6 py-4">
            <button
              type="button"
              onClick={clearShortlist}
              className="text-xs font-medium text-ink-muted underline-offset-4 transition hover:text-rose-600 hover:underline"
            >
              Clear shortlist
            </button>
            <div className="flex items-center gap-2">
              {cartTotal > 0 && (
                <button
                  type="button"
                  onClick={handleOpenCart}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-ink/40 hover:bg-surface-muted/50"
                >
                  <ShoppingCart className="h-3.5 w-3.5 text-brand-pink-dark" aria-hidden="true" />
                  <span>View cart ({cartTotal})</span>
                </button>
              )}
              <button
                type="button"
                onClick={closeDrawer}
                className="rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-ink/90"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
