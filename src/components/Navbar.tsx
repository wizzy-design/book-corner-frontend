import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import CatalogSearch from "./CatalogSearch";
import CartButton from "./CartButton";
import StickyHeader from "./StickyHeader";

interface NavbarProps {
  showSearch?: boolean;
  initialQuery?: string;
  showQuizLink?: boolean;
  showBackToCatalog?: boolean;
}

function SearchFallback() {
  return (
    <div
      aria-hidden="true"
      className="h-9 w-full rounded-full border border-border-subtle bg-surface-card"
    />
  );
}

export default function Navbar({
  showSearch = false,
  initialQuery = "",
  showQuizLink = true,
  showBackToCatalog = false,
}: NavbarProps) {
  return (
    <StickyHeader>
      <div className="site-container">
        <div className="flex h-15 sm:h-16 items-center justify-between gap-3 sm:gap-4">
          <Link
            href="/"
            className="flex items-center shrink-0 transition-opacity hover:opacity-85"
          >
            <span className="font-serif text-[1.3rem] sm:text-[1.4rem] tracking-tight text-ink">
              Book{" "}
              <span className="italic text-brand-pink-dark">Corner</span>
            </span>
          </Link>

          {showSearch && (
            <div className="hidden sm:block flex-1 max-w-md mx-2 lg:mx-6">
              <Suspense fallback={<SearchFallback />}>
                <CatalogSearch initialQuery={initialQuery} />
              </Suspense>
            </div>
          )}

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-2 sm:gap-3 shrink-0"
          >
            {showBackToCatalog ? (
              <Link
                href="/#catalog"
                className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3 sm:px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40 hover:bg-surface-muted/50"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden xs:inline sm:inline">Back to shelf</span>
                <span className="xs:hidden sm:hidden">Shelf</span>
              </Link>
            ) : (
              <Link
                href="/#catalog"
                className="hidden md:inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:bg-surface-muted/60 hover:text-ink"
              >
                Shelf
              </Link>
            )}

            {showQuizLink && (
              <Link
                href="/quiz"
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-pink/70 px-3 sm:px-3.5 py-1.5 text-xs font-semibold text-brand-pink-dark transition hover:bg-brand-pink active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quiz</span>
                <span className="hidden sm:inline">Match</span>
              </Link>
            )}

            <CartButton />
          </nav>
        </div>

        {showSearch && (
          <div className="sm:hidden pb-3">
            <Suspense fallback={<SearchFallback />}>
              <CatalogSearch initialQuery={initialQuery} />
            </Suspense>
          </div>
        )}
      </div>
    </StickyHeader>
  );
}
