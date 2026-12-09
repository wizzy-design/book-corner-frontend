"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ShoppingCart } from "lucide-react";
import type { Book } from "@/models/book";
import { useCart } from "@/context/CartContext";
import { formatPrice, getStockStatus } from "@/utils";
import BookCoverImage from "./BookCoverImage";

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();
  const { isOutOfStock, isLowStock, shortLabel } = getStockStatus(book.stock);
  const tags = Array.isArray(book.tags) ? book.tags : [];

  const handleAddToBasket = () => {
    if (isOutOfStock) return;
    addItem(book, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group flex flex-col">
      {/* Pink Background Tile with Centered Book */}
      <div className="relative">
        <Link href={`/books/${book.id}`} className="block cursor-pointer focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-pink-dark rounded-2xl">
          <div className="relative aspect-[1/0.92] w-full rounded-2xl bg-brand-pink flex items-center justify-center transition-colors duration-300 group-hover:bg-brand-pink-hover">
            <div className="relative h-[80%] w-[72%] transition-transform duration-300 group-hover:scale-[1.03]">
              <BookCoverImage
                src={book.image_url}
                alt={book.title || "Book cover"}
                sizes="(max-width: 640px) 70vw, (max-width: 1024px) 35vw, 20vw"
                className="object-contain [filter:drop-shadow(-8px_14px_18px_rgba(0,0,0,0.18))_drop-shadow(-2px_4px_6px_rgba(0,0,0,0.08))] transition-all duration-300 group-hover:[filter:drop-shadow(-10px_18px_24px_rgba(0,0,0,0.22))_drop-shadow(-3px_5px_8px_rgba(0,0,0,0.1))]"
              />
            </div>
          </div>
        </Link>

        {!isOutOfStock && (
          <button
            type="button"
            onClick={handleAddToBasket}
            aria-label={`Add ${book.title || "book"} to cart`}
            title={added ? "Added to cart" : "Add to cart"}
            className={`max-sm:hidden flex absolute bottom-2.5 right-2.5 z-10 h-9 w-9 cursor-pointer items-center justify-center rounded-full border shadow-sm transition-all duration-200 focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-pink-dark ${
              added
                ? "opacity-100 translate-y-0 border-emerald-600 bg-emerald-600 text-white"
                : "opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 focus-visible:opacity-100 focus-visible:translate-y-0 border-border-subtle/70 bg-surface-card/95 text-ink backdrop-blur-xs hover:border-brand-pink-dark hover:bg-brand-pink-dark hover:text-white active:scale-95"
            }`}
          >
            {added ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {/* Book Details */}
      <div className="mt-3 flex flex-col">
        {tags.length > 0 && (
          <Link href={`/books/${book.id}`} className="mb-1 flex flex-wrap gap-1 focus:outline-hidden">
            {tags.slice(0, 2).map((t) => (
              <span
                key={t.id}
                className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-semibold text-ink-secondary"
              >
                {t.name}
              </span>
            ))}
          </Link>
        )}

        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/books/${book.id}`}
            className="min-w-0 flex-1 rounded-md focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-pink-dark"
          >
            <h3
              className="line-clamp-1 text-base font-bold transition-colors font-sans! group-hover:text-brand-pink-dark"
              title={book.title}
            >
              {book.title || "Untitled Book"}
            </h3>
          </Link>

          {!isOutOfStock && (
            <button
              type="button"
              onClick={handleAddToBasket}
              aria-label={`Add ${book.title || "book"} to cart`}
              title={added ? "Added to cart" : "Add to cart"}
              className={`sm:hidden flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition active:scale-95 ${
                added
                  ? "border-emerald-600 bg-emerald-600 text-white"
                  : "border-border-subtle bg-surface-card text-ink-secondary hover:border-brand-pink-dark hover:text-brand-pink-dark"
              }`}
            >
              {added ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <ShoppingCart className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        <Link
          href={`/books/${book.id}`}
          className="flex flex-col rounded-lg focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-pink-dark"
        >
          <p className="mt-0.5 line-clamp-1 text-xs text-ink-subtle">
            By {book.author || "Unknown Author"}
          </p>

          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm font-medium text-ink">
              {formatPrice(book.price)}
            </span>

            <span
              className={`text-xs font-medium ${
                isOutOfStock
                  ? "text-rose-500"
                  : isLowStock
                    ? "text-amber-600"
                    : "text-ink-muted"
              }`}
            >
              {shortLabel}
            </span>
          </div>
        </Link>
      </div>
    </article>
  );
}
