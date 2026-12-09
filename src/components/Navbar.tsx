import Link from "next/link";
import { Sparkles } from "lucide-react";
import CartButton from "./CartButton";
import ShortlistButton from "./ShortlistButton";
import { BookCornerIcon } from "./Icons";
import StickyHeader from "./StickyHeader";

interface NavbarProps {
  showQuizLink?: boolean;
  showBackToCatalog?: boolean;
}

export default function Navbar({
  showQuizLink = true,
}: NavbarProps) {
  return (
    <StickyHeader>
      <div className="site-container">
        <div className="flex h-15 sm:h-16 items-center justify-between gap-3 sm:gap-4">
          <Link
            href="/"
            className="group flex items-center gap-2 shrink-0 transition-opacity hover:opacity-85"
          >
            <BookCornerIcon className="h-7 w-7 sm:h-8 sm:w-8 shrink-0 mt-1" />
            <span className="translate-y-[0.5px] font-sans text-[1.25rem] sm:text-[1.35rem] font-bold leading-none tracking-[-0.03em] text-ink">
              bookcorner
            </span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="flex items-center gap-2 sm:gap-3 shrink-0"
          >
            <Link
              href="/#catalog"
              className="hidden md:inline-flex rounded-full px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:bg-surface-muted/60 hover:text-ink"
            >
              Shelf
            </Link>

            {showQuizLink && (
              <Link
                href="/quiz"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-brand-pink/70 px-3.5 py-1.5 text-xs font-semibold text-brand-pink-dark transition hover:bg-brand-pink active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quiz Match</span>
              </Link>
            )}

            <ShortlistButton />
            <CartButton />
          </nav>
        </div>
      </div>
    </StickyHeader>
  );
}
