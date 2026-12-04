"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, Search, X } from "lucide-react";

interface CatalogSearchProps {
  initialQuery?: string;
}

function FlippingBookLoader() {
  return (
    <span
      className="relative inline-flex items-center justify-center w-3.5 h-2.5 mr-1.5"
      style={{ perspective: "120px" }}
      aria-hidden="true"
    >
      <span className="absolute left-0 top-0 w-[7px] h-[10px] rounded-l-[1px] bg-brand-pink border-l border-y border-brand-pink-dark/50" />
      <span className="absolute right-0 top-0 w-[7px] h-[10px] rounded-r-[1px] bg-brand-pink border-r border-y border-brand-pink-dark/50" />
      <span className="absolute left-1/2 top-0 -translate-x-1/2 w-[1px] h-[10px] bg-brand-pink-dark/80 z-10" />
      <span className="absolute left-1/2 top-0 w-[7px] h-[10px] rounded-r-[1px] bg-white border border-brand-pink-dark/60 animate-page-flip-1 origin-left" />
      <span className="absolute left-1/2 top-0 w-[7px] h-[10px] rounded-r-[1px] bg-white border border-brand-pink-dark/60 animate-page-flip-2 origin-left" />
    </span>
  );
}

export default function CatalogSearch({ initialQuery = "" }: CatalogSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get("query") ?? initialQuery;
  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);
  const [isPending, startTransition] = useTransition();

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearchTerm(urlQuery);
  }

  const scrollToCatalog = () => {
    const catalogEl = document.getElementById("catalog");
    if (catalogEl) {
      const headerOffset = 70;
      const elementPosition = catalogEl.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (searchTerm.trim()) {
      params.set("query", searchTerm.trim());
    } else {
      params.delete("query");
    }
    params.set("page", "1");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}#catalog`, { scroll: false });
    });
    scrollToCatalog();
  };

  const handleClear = () => {
    setSearchTerm("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("query");
    params.set("page", "1");
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}#catalog`, { scroll: false });
    });
    scrollToCatalog();
  };

  return (
    <form onSubmit={handleSearch} role="search" className="relative w-full">
      <label htmlFor="catalog-search" className="sr-only">
        Search books by title, author, or keyword
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle"
          aria-hidden="true"
        />

        <input
          id="catalog-search"
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search title, author, or keyword..."
          className="w-full rounded-full border border-border-subtle bg-surface-card py-2 pl-9 pr-20 text-sm text-ink placeholder:text-ink-subtle focus:border-ink/50 focus:outline-hidden focus:ring-2 focus:ring-ink/5 transition [&::-webkit-search-cancel-button]:hidden"
        />

        <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {searchTerm && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-full p-1.5 text-ink-muted transition hover:bg-surface-muted hover:text-ink"
              aria-label="Clear search"
              title="Clear search"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="submit"
            disabled={isPending}
            aria-label="Submit search"
            title="Search"
            className="inline-flex h-7 items-center justify-center rounded-full px-2 text-ink-secondary transition hover:bg-surface-muted hover:text-ink disabled:opacity-70 active:scale-95"
          >
            {isPending ? (
              <FlippingBookLoader />
            ) : (
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
