import Link from "next/link";
import { BookOpen, MapPin, Sparkles, Truck } from "lucide-react";
import { APP_CONSTANTS } from "@/constants";
import CartButton from "./CartButton";
import { BookCornerIcon, TikTokIcon, WhatsAppIcon } from "./Icons";

export default function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-gradient-to-b from-surface-card to-brand-pink/25">
      <div className="site-container py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 transition-opacity hover:opacity-85"
            >
              <BookCornerIcon className="h-6 w-6 shrink-0" />
              <span className="font-sans text-lg font-bold leading-none tracking-[-0.03em] text-ink">
                bookcorner
              </span>
            </Link>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <a
                href={APP_CONSTANTS.locationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 underline-offset-4 transition hover:text-ink hover:underline"
              >
                <MapPin className="h-3.5 w-3.5 text-brand-pink-dark" aria-hidden="true" />
                {APP_CONSTANTS.location}
              </a>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-brand-pink-dark" aria-hidden="true" />
                Nationwide delivery
              </span>
            </div>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/#catalog"
              className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card/80 px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-ink/30 hover:text-ink"
            >
              <BookOpen className="h-3.5 w-3.5 text-brand-pink-dark" aria-hidden="true" />
              <span>Shelf</span>
            </Link>

            <Link
              href="/quiz"
              className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface-card/80 px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-brand-pink-dark/40 hover:bg-brand-pink/40 hover:text-brand-pink-dark"
            >
              <Sparkles className="h-3.5 w-3.5 text-brand-pink-dark" aria-hidden="true" />
              <span>Quiz</span>
            </Link>

            <span className="mx-1 h-4 w-px bg-border-subtle" aria-hidden="true" />

            <a
              href={APP_CONSTANTS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Order on WhatsApp"
              title="WhatsApp"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface-card/80 text-ink-secondary transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
            >
              <WhatsAppIcon className="h-3.5 w-3.5 fill-current" />
            </a>

            <a
              href={APP_CONSTANTS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow on TikTok"
              title="TikTok"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border-subtle bg-surface-card/80 text-ink-secondary transition hover:border-brand-pink-dark/40 hover:bg-brand-pink/50 hover:text-brand-pink-dark"
            >
              <TikTokIcon className="h-3.5 w-3.5 fill-current" />
            </a>

            <CartButton />
          </nav>
        </div>
      </div>

      <div className="border-t border-border-subtle/70 py-4">
        <div className="site-container flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <p>© 2026 bookcorner. All rights reserved.</p>
          <p>
            Built by{" "}
            <a
              href="https://devbymighty.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink-secondary underline-offset-4 transition hover:text-ink hover:underline"
            >
              Wisdom Mighty Ochei
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
