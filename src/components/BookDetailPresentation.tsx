"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Share2,
  Check,
  Minus,
  Plus,
  ShoppingCart,
} from "lucide-react";
import type { Book } from "@/models/book";
import { useCart } from "@/context/CartContext";
import { formatPrice, getStockStatus } from "@/utils";
import { APP_CONSTANTS } from "@/constants";
import BookCoverImage from "./BookCoverImage";
import { WhatsAppIcon } from "./Icons";

interface BookDetailPresentationProps {
  book: Book;
}

export default function BookDetailPresentation({
  book,
}: BookDetailPresentationProps) {
  const safeStock =
    typeof book.stock === "number" && Number.isFinite(book.stock)
      ? book.stock
      : 0;
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const { addItem, items, isHydrated, openDrawer } = useCart();
  const inCartQuantity = isHydrated
    ? (items.find((item) => item.bookId === book.id)?.quantity ?? 0)
    : 0;

  const { isOutOfStock, isLowStock, detailedLabel } = getStockStatus(safeStock);
  const maxQuantity = Math.max(1, safeStock);
  const tags = Array.isArray(book.tags) ? book.tags : [];

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: book.title, url });
        return;
      }
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch {
      // Share cancelled or clipboard unavailable
    }
  };

  const handleAddToCart = () => {
    addItem(book, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const safePrice =
    typeof book.price === "number" && Number.isFinite(book.price)
      ? book.price
      : 0;
  const totalPrice = safePrice * quantity;

  const whatsappNumber = APP_CONSTANTS.phone.replace("+", "");
  const whatsappMessage = encodeURIComponent(
    `Hello Book Corner! I would like to order:\n\nBook: "${book.title}"\nAuthor: ${book.author}\nQuantity: ${quantity}\nTotal: ${formatPrice(totalPrice)}\n\nPlease advise on delivery to my address.`,
  );
  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
      {/* Left Column: Signature Pink Book Tile Presentation */}
      <div className="lg:col-span-5">
        <div className="sticky top-24">
          <div className="relative aspect-[1/1.05] w-full rounded-3xl bg-brand-pink flex items-center justify-center p-8 transition-colors duration-300 shadow-xs">
            <div
              className="pointer-events-none absolute -inset-2 rounded-3xl bg-brand-pink/50 blur-xl opacity-60"
              aria-hidden="true"
            />

            <div className="relative h-[95%] w-[80%] max-w-[320px]">
              <BookCoverImage
                src={book.image_url}
                alt={book.title || "Book cover"}
                priority
                sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 30vw"
                className="object-contain [filter:drop-shadow(-12px_22px_28px_rgba(0,0,0,0.22))_drop-shadow(-3px_6px_10px_rgba(0,0,0,0.1))] transition-transform duration-500 hover:scale-[1.02]"
                fallbackText="Cover Not Available"
                iconClassName="mb-3 h-14 w-14 stroke-current"
                fallbackClassName="flex h-full w-full flex-col items-center justify-center rounded-2xl bg-white p-6 text-center text-zinc-400 shadow-sm border border-zinc-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Book Details & Actions */}
      <div className="lg:col-span-7 flex flex-col">
        {tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {tags.map((t) => (
              <Link
                key={t.id}
                href={`/?genre=${encodeURIComponent(t.name)}#catalog`}
                className="inline-flex items-center rounded-full border border-border-subtle bg-surface-card px-3 py-1 text-xs font-medium text-ink-secondary shadow-[0_1px_2px_rgba(28,25,23,0.03)] transition hover:border-brand-pink-dark/40 hover:bg-brand-pink/40 hover:text-brand-pink-dark"
              >
                {t.name}
              </Link>
            ))}
          </div>
        )}

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-zinc-900 font-sans!">
          {book.title || "Untitled Book"}
        </h1>

        <p className="mt-2 text-base text-zinc-600">
          Written by{" "}
          <span className="font-semibold text-zinc-900">
            {book.author || "Unknown Author"}
          </span>
        </p>

        {/* Price & Stock Row */}
        <div className="mt-6 flex flex-wrap items-baseline gap-4 border-y border-border-subtle py-4">
          <span className="text-3xl font-extrabold text-brand-gold">
            {formatPrice(safePrice)}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              isOutOfStock
                ? "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                : isLowStock
                  ? "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
                  : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isOutOfStock
                  ? "bg-rose-500"
                  : isLowStock
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              aria-hidden="true"
            />
            {detailedLabel}
          </span>
        </div>

        {/* Book Synopsis / Description */}
        <section className="mt-6" aria-labelledby="book-description-heading">
          <h2
            id="book-description-heading"
            className="font-sans! text-xs font-semibold uppercase tracking-wider text-zinc-400"
          >
            Description
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-700 whitespace-pre-line">
            {book.description?.trim() ||
              "No description provided for this book."}
          </p>
        </section>

        {/* Quantity Selector & Order Section */}
        {!isOutOfStock && (
          <div className="mt-8 rounded-2xl border border-border-subtle bg-surface-card p-4 shadow-[0_8px_28px_-16px_rgba(28,25,23,0.14)] sm:p-5">
            {/* Quantity & Total */}
            <div className="flex items-center justify-between gap-4">
              <div
                className="inline-flex h-11 items-center rounded-xl border border-border-subtle bg-surface-muted/50 p-1"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-ink transition hover:bg-surface-card hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span
                  className="w-9 text-center text-sm font-semibold tabular-nums text-ink"
                  aria-live="polite"
                >
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(maxQuantity, q + 1))
                  }
                  disabled={quantity >= maxQuantity}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-ink transition hover:bg-surface-card hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:shadow-none"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="text-right">
                <p className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
                  Total
                </p>
                <p className="text-lg font-bold leading-tight tabular-nums text-ink">
                  {formatPrice(totalPrice)}
                </p>
              </div>
            </div>

            {quantity >= maxQuantity && maxQuantity > 1 && (
              <p className="mt-2 text-xs text-amber-700">
                That&apos;s all we have in stock.
              </p>
            )}

            {/* Actions */}
            <div className="mt-4 flex flex-col gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-xs transition active:scale-[0.98] ${
                    addedToCart
                      ? "bg-emerald-600 hover:bg-emerald-600"
                      : "bg-brand-pink-dark hover:bg-brand-pink-dark/90"
                  }`}
                >
                  {addedToCart ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Added to Cart</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Add to Cart</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  title={copied ? "Link copied" : "Share"}
                  className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border-subtle bg-surface-card text-ink-secondary transition hover:border-ink/30 hover:text-ink active:scale-95"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <Share2 className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span className="sr-only">{copied ? "Link copied" : "Share"}</span>
                </button>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 text-sm font-semibold text-emerald-700 transition hover:border-emerald-300 hover:bg-emerald-100 active:scale-[0.99]"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0 fill-current" />
                <span>Order via WhatsApp</span>
              </a>
            </div>

            {/* In-cart status */}
            {inCartQuantity > 0 && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-surface-muted/60 px-3.5 py-2.5 text-xs">
                <span className="inline-flex items-center gap-1.5 text-ink-secondary">
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  {inCartQuantity} in your cart
                </span>
                <button
                  type="button"
                  onClick={openDrawer}
                  className="font-semibold text-brand-pink-dark underline-offset-4 transition hover:underline"
                >
                  View cart
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
