import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Book, BooksApiResponse } from "@/models/book";
import { getBooks } from "@/lib/api";
import { buildBookListJsonLd } from "@/lib/seo";
import BookCard from "./BookCard";
import { BookPlaceholderIcon } from "./Icons";
import JsonLd from "./JsonLd";

interface BooksSearchParams {
  query?: string;
  genre?: string;
  page?: string;
}

interface BooksProps {
  searchParams?: BooksSearchParams | Promise<BooksSearchParams>;
}

export default async function Books({ searchParams }: BooksProps) {
  const resolvedParams = await searchParams;
  const query = resolvedParams?.query?.trim() || "";
  const genre = resolvedParams?.genre?.trim() || "";
  const parsedPage = Number.parseInt(resolvedParams?.page ?? "1", 10);
  const currentPage = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const limit = 12;

  let result: BooksApiResponse | null = null;
  try {
    result = await getBooks({
      query: query || undefined,
      genre: genre || undefined,
      page: currentPage,
      limit,
    });
  } catch (err) {
    console.error("Error loading books from API:", err);
  }

  const books: Book[] = Array.isArray(result?.data) ? result.data : [];
  const total = typeof result?.total === "number" && Number.isFinite(result.total) ? result.total : books.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  const createPageUrl = (pageNumber: number) => {
    const params = new URLSearchParams();
    if (query) params.set("query", query);
    if (genre) params.set("genre", genre);
    params.set("page", pageNumber.toString());
    return `/?${params.toString()}#catalog`;
  };

  if (!result || books.length === 0) {
    return (
      <section className="site-container pt-4 pb-12">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border-subtle bg-surface-card/70 p-12 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-ink-muted">
            <BookPlaceholderIcon className="h-6 w-6 stroke-current" />
          </div>
          <h3 className="text-base font-semibold text-ink">
            {!result ? "Unable to load books" : "No books found"}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-ink-secondary">
            {!result
              ? "The book catalog is currently unavailable. Please check back shortly."
              : query || genre
                ? `No results match your criteria${genre ? ` in genre "${genre}"` : ""}${query ? ` for "${query}"` : ""}. Try adjusting your filters.`
                : "There are currently no published books available."}
          </p>
          {(query || genre) && (
            <Link
              href="/#catalog"
              className="mt-5 inline-flex items-center rounded-full bg-ink px-5 py-2 text-xs font-medium text-background transition hover:bg-ink/90"
            >
              Clear filters
            </Link>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="site-container pt-4 pb-12">
      <JsonLd data={buildBookListJsonLd(books)} />
      {/* Books Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 gap-y-14">
        {books.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>

      {/* Catalog Footer: Summary & Pagination */}
      <div className="mt-12 flex flex-col-reverse items-center justify-between gap-4 border-t border-border-subtle/80 pt-6 sm:mt-14 sm:flex-row">
        <p className="text-center text-xs text-ink-muted sm:text-left">
          {query || genre || totalPages > 1 ? (
            <>
              Showing <span className="font-medium text-ink">{books.length}</span> of{" "}
              <span className="font-medium text-ink">{total}</span>
              {genre ? ` in ${genre}` : ""}
              {query ? ` for "${query}"` : ""}
            </>
          ) : (
            <>
              <span className="font-medium text-ink">{total}</span>{" "}
              {total === 1 ? "title" : "titles"}
            </>
          )}
          {(query || genre) && (
            <Link
              href="/#catalog"
              className="ml-2 text-ink underline underline-offset-4 transition hover:text-brand-pink-dark"
            >
              Clear
            </Link>
          )}
        </p>

        {totalPages > 1 && (
          <nav
            aria-label="Catalog pagination"
            className="flex items-center justify-center gap-1.5"
          >
            {currentPage > 1 ? (
              <Link
                href={createPageUrl(currentPage - 1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface-card text-xs font-medium text-ink-secondary transition hover:border-ink/40 hover:text-ink sm:w-auto sm:gap-1 sm:px-3"
              >
                <ChevronLeft className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Previous</span>
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full border border-border-subtle bg-surface-muted/60 text-xs font-medium text-ink-subtle sm:w-auto sm:gap-1 sm:px-3"
              >
                <ChevronLeft className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Previous</span>
              </span>
            )}

            <div className="flex flex-wrap items-center justify-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const isCurrent = p === currentPage;
                return (
                  <Link
                    key={p}
                    href={createPageUrl(p)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium transition sm:h-7 sm:w-7 ${
                      isCurrent
                        ? "border-ink bg-ink text-background"
                        : "border-border-subtle bg-surface-card text-ink-secondary hover:border-ink/40 hover:text-ink"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
            </div>

            {currentPage < totalPages ? (
              <Link
                href={createPageUrl(currentPage + 1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface-card text-xs font-medium text-ink-secondary transition hover:border-ink/40 hover:text-ink sm:w-auto sm:gap-1 sm:px-3"
              >
                <span className="sr-only sm:not-sr-only">Next</span>
                <ChevronRight className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              </Link>
            ) : (
              <span
                aria-disabled="true"
                className="inline-flex h-8 w-8 cursor-not-allowed items-center justify-center rounded-full border border-border-subtle bg-surface-muted/60 text-xs font-medium text-ink-subtle sm:w-auto sm:gap-1 sm:px-3"
              >
                <span className="sr-only sm:not-sr-only">Next</span>
                <ChevronRight className="h-4 w-4 shrink-0 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              </span>
            )}
          </nav>
        )}
      </div>
    </section>
  );
}
