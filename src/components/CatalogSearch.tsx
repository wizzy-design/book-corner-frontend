"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Search, X } from "lucide-react";

interface CatalogSearchProps {
  initialQuery?: string;
}

function FlippingBookLoader() {
  return (
    <span
      className="relative inline-flex items-center justify-center w-3.5 h-2.5"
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
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setSearchTerm(urlQuery);
  }

  const pushQuery = (value: string) => {
    const trimmed = value.trim();
    if (trimmed === urlQuery) return;

    const params = new URLSearchParams(searchParams.toString());
    if (trimmed) {
      params.set("query", trimmed);
    } else {
      params.delete("query");
    }
    params.set("page", "1");

    startTransition(() => {
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    });
  };

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleChange = (value: string) => {
    setSearchTerm(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      pushQuery(value);
    }, 350);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (debounceRef.current) clearTimeout(debounceRef.current);
    pushQuery(searchTerm);
  };

  const handleClear = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setSearchTerm("");
    pushQuery("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape" && searchTerm) {
      e.preventDefault();
      handleClear();
    }
  };

  return (
    <form onSubmit={handleSearch} role="search" className="relative w-full">
      <label htmlFor="catalog-search" className="sr-only">
        Search books by title, author, or keyword
      </label>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-ink-muted"
          aria-hidden="true"
        />

        <input
          ref={inputRef}
          id="catalog-search"
          type="search"
          value={searchTerm}
          onChange={(e) => handleChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search by title, author, or topic..."
          className="h-10 w-full rounded-full border border-border-subtle bg-surface-card pl-10 pr-10 text-sm text-ink shadow-[0_2px_10px_-4px_rgba(28,25,23,0.08)] placeholder:text-ink-subtle transition hover:border-ink/30 focus:border-brand-pink-dark/60 focus:outline-hidden focus:ring-4 focus:ring-brand-pink/50 [&::-webkit-search-cancel-button]:hidden"
        />

        <div className="absolute right-2.5 flex items-center">
          {isPending ? (
            <span
              className="inline-flex h-6 w-6 items-center justify-center"
              role="status"
              aria-label="Searching"
            >
              <FlippingBookLoader />
            </span>
          ) : (
            searchTerm && (
              <button
                type="button"
                onClick={handleClear}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-surface-muted/80 text-ink-muted transition hover:bg-brand-pink hover:text-brand-pink-dark active:scale-95"
                aria-label="Clear search"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )
          )}
        </div>
      </div>
    </form>
  );
}
