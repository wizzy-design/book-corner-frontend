"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Plus, Search, Sparkles, X } from "lucide-react";
import type { Book, BookLookupResult, CreateBookPayload } from "@/models/book";
import type { Tag } from "@/models/tag";
import {
  ApiError,
  adminCreateBook,
  adminCreateTag,
  adminLookupBook,
  adminReplaceBookTags,
  adminUpdateBook,
} from "@/lib/api";
import { triggerCatalogRevalidation } from "@/lib/revalidate";
import BookCoverImage from "./BookCoverImage";

interface AdminBookFormModalProps {
  token: string;
  book: Book | null;
  tags: Tag[];
  onTagCreated: (tag: Tag) => void;
  onSaved: () => void;
  onClose: () => void;
  onUnauthorized: () => void;
}

export default function AdminBookFormModal({
  token,
  book,
  tags,
  onTagCreated,
  onSaved,
  onClose,
  onUnauthorized,
}: AdminBookFormModalProps) {
  const isEditing = Boolean(book);

  const [title, setTitle] = useState(book?.title ?? "");
  const [author, setAuthor] = useState(book?.author ?? "");
  const [description, setDescription] = useState(book?.description ?? "");
  const [price, setPrice] = useState(book?.price ? String(book.price) : "");
  const [stock, setStock] = useState(
    typeof book?.stock === "number" ? String(book.stock) : "1"
  );
  const [imageUrl, setImageUrl] = useState(book?.image_url ?? "");
  const [status, setStatus] = useState<"published" | "draft">(
    book?.status === "published" ? "published" : "draft"
  );
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>(
    () => book?.tags?.map((t) => t.id) ?? []
  );

  // Lookup state
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupResults, setLookupResults] = useState<BookLookupResult[]>([]);
  const [isLookingUp, setIsLookingUp] = useState(false);

  // New tag state
  const [newTagName, setNewTagName] = useState("");
  const [isCreatingTag, setIsCreatingTag] = useState(false);

  // Submit state
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleLookup = async () => {
    const q = lookupQuery.trim();
    if (!q) return;
    setIsLookingUp(true);
    setErrorMessage(null);
    try {
      const res = await adminLookupBook(q, token);
      setLookupResults(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError ? err.message : "Failed to look up book metadata."
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  const applyLookupResult = (result: BookLookupResult) => {
    if (result.title) setTitle(result.title);
    if (result.author) setAuthor(result.author);
    if (result.description) setDescription(result.description);
    if (result.image_url) setImageUrl(result.image_url);

    if (Array.isArray(result.suggested_tags) && result.suggested_tags.length > 0) {
      const lowerSuggested = new Set(
        result.suggested_tags.map((t) => t.toLowerCase().trim())
      );
      const matchingIds = tags
        .filter((t) => lowerSuggested.has(t.name.toLowerCase().trim()))
        .map((t) => t.id);
      if (matchingIds.length > 0) {
        setSelectedTagIds((prev) => Array.from(new Set([...prev, ...matchingIds])));
      }
    }
    setLookupResults([]);
  };

  const toggleTag = (tagId: number) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const handleCreateTag = async () => {
    const trimmed = newTagName.trim();
    if (!trimmed) return;
    setIsCreatingTag(true);
    setErrorMessage(null);
    try {
      const res = await adminCreateTag(trimmed, token);
      if (res?.data) {
        onTagCreated(res.data);
        setSelectedTagIds((prev) =>
          prev.includes(res.data.id) ? prev : [...prev, res.data.id]
        );
        setNewTagName("");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError ? err.message : "Could not create tag."
      );
    } finally {
      setIsCreatingTag(false);
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSaving(true);

    const payload: CreateBookPayload = {
      title: title.trim(),
      author: author.trim(),
      description: description.trim(),
      price: Number(price) || 0,
      stock: Math.max(0, Math.floor(Number(stock) || 0)),
      image_url: imageUrl.trim(),
      status,
      tag_ids: selectedTagIds,
    };

    try {
      if (isEditing && book) {
        await adminUpdateBook(book.id, payload, token);
        await adminReplaceBookTags(book.id, selectedTagIds, token);
        await triggerCatalogRevalidation(book.id);
      } else {
        const created = await adminCreateBook(payload, token);
        await triggerCatalogRevalidation(created?.data?.id);
      }
      onSaved();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setErrorMessage(
        err instanceof ApiError ? err.message : "Failed to save book."
      );
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-book-modal-title"
    >
      <div
        className="fixed inset-0 bg-ink/40 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border-subtle bg-surface-card shadow-2xl">
        <div className="flex items-center justify-between border-b border-border-subtle px-6 py-4">
          <h2 id="admin-book-modal-title" className="font-serif text-xl text-ink">
            {isEditing ? "Edit Book" : "Add New Book"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-ink-muted hover:bg-surface-muted hover:text-ink"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Metadata Lookup */}
          <div className="rounded-2xl border border-border-subtle bg-surface-muted/40 p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-ink mb-2">
              <Sparkles className="h-3.5 w-3.5 text-brand-pink-dark" aria-hidden="true" />
              <span>Metadata Lookup (ISBN or Title)</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={lookupQuery}
                onChange={(e) => setLookupQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleLookup();
                  }
                }}
                placeholder="e.g. 9780593356159 or Things Fall Apart"
                className="flex-1 rounded-xl border border-border-subtle bg-surface-card px-3.5 py-2 text-xs text-ink placeholder:text-ink-subtle focus:border-brand-pink-dark focus:outline-none"
              />
              <button
                type="button"
                onClick={handleLookup}
                disabled={isLookingUp || !lookupQuery.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-xs font-semibold text-white transition hover:bg-ink/90 disabled:opacity-50"
              >
                {isLookingUp ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
                <span>Lookup</span>
              </button>
            </div>

            {lookupResults.length > 0 && (
              <ul className="mt-3 max-h-72 space-y-2.5 overflow-y-auto">
                {lookupResults.map((res, idx) => {
                  const suggestedTags = Array.isArray(res.suggested_tags)
                    ? res.suggested_tags
                    : [];
                  return (
                    <li
                      key={`${res.title}-${idx}`}
                      className="flex items-start justify-between gap-3 rounded-xl border border-border-subtle bg-surface-card p-3 text-xs"
                    >
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="relative h-20 w-14 shrink-0 overflow-hidden rounded-lg bg-brand-pink">
                          <BookCoverImage
                            src={res.image_url}
                            alt={res.title || "Book cover"}
                            sizes="56px"
                            className="object-cover"
                            fallbackText=""
                            iconClassName="h-4 w-4 text-ink-muted"
                            fallbackClassName="flex h-full w-full items-center justify-center bg-brand-pink"
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                          <p className="truncate font-semibold text-ink">
                            {res.title || "Untitled"}
                          </p>
                          <p className="truncate text-ink-muted">
                            {res.author || "Unknown Author"}
                          </p>
                          {res.description ? (
                            <p className="line-clamp-2 text-[11px] leading-relaxed text-ink-secondary">
                              {res.description}
                            </p>
                          ) : (
                            <p className="text-[11px] italic text-ink-subtle">
                              No description available
                            </p>
                          )}
                          {suggestedTags.length > 0 && (
                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {suggestedTags.map((tag) => (
                                <span
                                  key={tag}
                                  className="rounded-full bg-brand-pink/60 px-2 py-0.5 text-[10px] font-medium text-brand-pink-dark"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => applyLookupResult(res)}
                        className="shrink-0 rounded-full bg-brand-pink px-3 py-1.5 text-[11px] font-semibold text-brand-pink-dark hover:bg-brand-pink-hover"
                      >
                        Use This
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Book Form */}
          <form id="admin-book-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-secondary mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm text-ink focus:border-brand-pink-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1">
                  Author *
                </label>
                <input
                  type="text"
                  required
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm text-ink focus:border-brand-pink-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) =>
                    setStatus(e.target.value === "published" ? "published" : "draft")
                  }
                  className="w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm text-ink focus:border-brand-pink-dark focus:outline-none"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1">
                  Price (₦) *
                </label>
                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm text-ink focus:border-brand-pink-dark focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-secondary mb-1">
                  Stock *
                </label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm text-ink focus:border-brand-pink-dark focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-secondary mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm text-ink focus:border-brand-pink-dark focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-ink-secondary mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-border-subtle bg-background px-3.5 py-2 text-sm text-ink focus:border-brand-pink-dark focus:outline-none"
                />
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-xs font-semibold text-ink-secondary mb-2">
                Genres / Tags
              </label>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {tags.map((tag) => {
                  const active = selectedTagIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                        active
                          ? "bg-brand-pink-dark text-white"
                          : "border border-border-subtle bg-background text-ink-secondary hover:border-ink/40"
                      }`}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="Create a new tag..."
                  className="flex-1 rounded-xl border border-border-subtle bg-background px-3 py-1.5 text-xs text-ink focus:border-brand-pink-dark focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleCreateTag}
                  disabled={isCreatingTag || !newTagName.trim()}
                  className="inline-flex items-center gap-1 rounded-xl border border-border-subtle bg-surface-muted px-3 py-1.5 text-xs font-semibold text-ink hover:bg-surface-muted/80 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Tag</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border-subtle bg-surface-muted/30 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-subtle bg-surface-card px-4 py-2 text-xs font-semibold text-ink-secondary hover:bg-surface-muted"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-book-form"
            disabled={isSaving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-pink-dark px-5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-brand-pink-dark/90 disabled:opacity-60"
          >
            {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isEditing ? "Save Changes" : "Create Book"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
