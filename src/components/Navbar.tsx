import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CatalogSearch from "./CatalogSearch";
import CartButton from "./CartButton";

interface NavbarProps {
  showSearch?: boolean;
  initialQuery?: string;
  showQuizLink?: boolean;
  showBackToCatalog?: boolean;
}

export default function Navbar({
  showSearch = false,
  initialQuery = "",
  showQuizLink = true,
  showBackToCatalog = false,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle/80 bg-background/90 backdrop-blur-md">
      <div className="site-container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center shrink-0">
          <span className="font-serif text-[1.35rem] tracking-tight text-ink">
            Book{" "}
            <span className="italic text-brand-pink-dark">Corner</span>
          </span>
        </Link>

        {showSearch && (
          <div className="flex-1 max-w-md mx-2 sm:mx-6">
            <Suspense
              fallback={
                <div
                  aria-hidden="true"
                  className="h-9 w-full rounded-full border border-border-subtle bg-surface-card"
                />
              }
            >
              <CatalogSearch initialQuery={initialQuery} />
            </Suspense>
          </div>
        )}

        <nav aria-label="Primary navigation" className="flex items-center gap-4 shrink-0">
          {showBackToCatalog ? (
            <Link
              href="/#catalog"
              className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40 hover:bg-surface-muted/50"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to shelf</span>
            </Link>
          ) : (
            <Link
              href="/#catalog"
              className="hidden md:inline-flex text-sm text-ink-secondary transition hover:text-ink"
            >
              Shelf
            </Link>
          )}

          {showQuizLink && (
            <Link
              href="/quiz"
              className="inline-flex items-center rounded-full border border-border-subtle bg-surface-card px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink/40 hover:bg-surface-muted/50"
            >
              Book Quiz
            </Link>
          )}

          <CartButton />
        </nav>
      </div>
    </header>
  );
}
