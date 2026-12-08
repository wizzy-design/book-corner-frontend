"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
} from "lucide-react";
import type { Book } from "@/models/book";
import type { Tag } from "@/models/tag";
import {
  ApiError,
  adminDeleteBook,
  adminGetBooks,
  adminToggleBookStatus,
  getTags,
} from "@/lib/api";
import { triggerCatalogRevalidation } from "@/lib/revalidate";
import { formatPrice } from "@/utils";
import BookCoverImage from "./BookCoverImage";
import AdminBookFormModal from "./AdminBookFormModal";

interface AdminBooksManagerProps {
  token: string;
  onUnauthorized: () => void;
}

const PAGE_LIMIT = 12;

export default function AdminBooksManager({
  token,
  onUnauthorized,
}: AdminBooksManagerProps) {
  const [books, setBooks] = useState<Book[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyBookId, setBusyBookId] = useState<number | null>(null);

  const [modalBook, setModalBook] = useState<Book | null | undefined>(undefined);

  const fetchCatalog = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [booksRes, tagsList] = await Promise.all([
        adminGetBooks(page, PAGE_LIMIT, token),
        getTags().catch(() => [] as Tag[]),
      ]);
      setBooks(Array.isArray(booksRes?.data) ? booksRes.data : []);
      setTotal(booksRes?.total ?? 0);
      setTags(tagsList);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError ? err.message : "Failed to load catalog books."
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, token, onUnauthorized]);

  useEffect(() => {
    let active = true;

    Promise.all([
      adminGetBooks(page, PAGE_LIMIT, token),
      getTags().catch(() => [] as Tag[]),
    ])
      .then(([booksRes, tagsList]) => {
        if (!active) return;
        setBooks(Array.isArray(booksRes?.data) ? booksRes.data : []);
        setTotal(booksRes?.total ?? 0);
        setTags(tagsList);
        setErrorMessage(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          onUnauthorized();
          return;
        }
        setErrorMessage(
          err instanceof ApiError ? err.message : "Failed to load catalog books."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, token, onUnauthorized]);

  const handleToggleStatus = async (book: Book) => {
    const nextStatus = book.status === "published" ? "draft" : "published";
    setBusyBookId(book.id);
    setErrorMessage(null);
    try {
      await adminToggleBookStatus(book.id, nextStatus, token);
      setBooks((prev) =>
        prev.map((b) => (b.id === book.id ? { ...b, status: nextStatus } : b))
      );
      void triggerCatalogRevalidation(book.id);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError ? err.message : "Failed to update book status."
      );
    } finally {
      setBusyBookId(null);
    }
  };

  const handleDelete = async (book: Book) => {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) {
      return;
    }
    setBusyBookId(book.id);
    setErrorMessage(null);
    try {
      await adminDeleteBook(book.id, token);
      void triggerCatalogRevalidation(book.id);
      await fetchCatalog();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError
          ? err.message
          : "Could not delete this book. It may be referenced by existing orders."
      );
    } finally {
      setBusyBookId(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink">Catalog Books</h1>
          <p className="mt-1 text-xs text-ink-muted">
            {total} {total === 1 ? "book" : "books"} in catalog (including drafts)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalBook(null)}
          className="inline-flex items-center gap-2 rounded-full bg-brand-pink-dark px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-brand-pink-dark/90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Book</span>
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Loading catalog books"
          className="overflow-hidden rounded-3xl border border-border-subtle bg-surface-card shadow-xs"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-surface-muted/40 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Book</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Tags</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle animate-pulse">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <tr key={idx}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-9 shrink-0 rounded bg-brand-pink/60" />
                        <div className="space-y-2 flex-1 max-w-[220px]">
                          <div className="h-3.5 w-3/4 rounded bg-surface-muted" />
                          <div className="h-3 w-1/2 rounded bg-surface-muted/80" />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-3.5 w-16 rounded bg-surface-muted" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-3.5 w-8 rounded bg-surface-muted" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="h-5 w-16 rounded-full bg-surface-muted" />
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex gap-1">
                        <div className="h-4 w-12 rounded-full bg-surface-muted" />
                        <div className="h-4 w-14 rounded-full bg-surface-muted" />
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <div className="h-7 w-7 rounded-lg bg-surface-muted" />
                        <div className="h-7 w-7 rounded-lg bg-surface-muted" />
                        <div className="h-7 w-7 rounded-lg bg-surface-muted" />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : books.length === 0 ? (
        <div className="rounded-3xl border border-border-subtle bg-surface-card p-12 text-center">
          <p className="font-serif text-xl text-ink">No books yet</p>
          <p className="mt-1 text-xs text-ink-muted">
            Add your first book or look one up by ISBN.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border-subtle bg-surface-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border-subtle bg-surface-muted/40 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-5 py-3.5">Book</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Tags</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {books.map((book) => {
                  const isBusy = busyBookId === book.id;
                  const isPublished = book.status === "published";
                  return (
                    <tr
                      key={book.id}
                      onClick={() => {
                        if (!isBusy) setModalBook(book);
                      }}
                      className="cursor-pointer transition-colors hover:bg-surface-muted/30"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-9 shrink-0 overflow-hidden rounded bg-brand-pink">
                            <BookCoverImage
                              src={book.image_url}
                              alt={book.title}
                              sizes="36px"
                              className="object-cover"
                              fallbackText=""
                              iconClassName="h-3.5 w-3.5 text-ink-muted"
                              fallbackClassName="flex h-full w-full items-center justify-center bg-brand-pink"
                            />
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <p className="truncate font-semibold text-ink">
                              {book.title}
                            </p>
                            <p className="truncate text-xs text-ink-muted">
                              {book.author}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-brand-gold whitespace-nowrap">
                        {formatPrice(book.price)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-ink">
                        {book.stock}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            isPublished
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                              : "bg-surface-muted text-ink-secondary ring-1 ring-border-subtle"
                          }`}
                        >
                          {book.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {(book.tags ?? []).slice(0, 3).map((t) => (
                            <span
                              key={t.id}
                              className="rounded-full bg-brand-pink/60 px-2 py-0.5 text-[10px] font-medium text-brand-pink-dark"
                            >
                              {t.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div
                          className="inline-flex items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleToggleStatus(book)}
                            title={isPublished ? "Move to draft" : "Publish book"}
                            className="rounded-lg border border-border-subtle p-1.5 text-ink-secondary hover:bg-surface-muted disabled:opacity-40"
                          >
                            {isPublished ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => setModalBook(book)}
                            title="Edit book"
                            className="rounded-lg border border-border-subtle p-1.5 text-ink-secondary hover:bg-surface-muted disabled:opacity-40"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleDelete(book)}
                            title="Delete book"
                            className="rounded-lg border border-border-subtle p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-ink-muted">
          <span>
            Page {page} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-full border border-border-subtle bg-surface-card px-4 py-1.5 font-medium text-ink disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-full border border-border-subtle bg-surface-card px-4 py-1.5 font-medium text-ink disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {modalBook !== undefined && (
        <AdminBookFormModal
          token={token}
          book={modalBook}
          tags={tags}
          onTagCreated={(tag) => setTags((prev) => [...prev, tag])}
          onSaved={() => {
            setModalBook(undefined);
            void fetchCatalog();
          }}
          onClose={() => setModalBook(undefined)}
          onUnauthorized={onUnauthorized}
        />
      )}
    </div>
  );
}
