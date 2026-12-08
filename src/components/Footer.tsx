import Link from "next/link";
import { APP_CONSTANTS } from "@/constants";

export default function Footer() {
  return (
    <footer className="border-t border-border-subtle bg-surface-card">
      <div className="site-container py-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link href="/" className="font-serif text-lg tracking-tight text-ink">
              Book <span className="italic text-brand-pink-dark">Corner</span>
            </Link>
            <p className="mt-1 text-xs text-ink-muted">
              {APP_CONSTANTS.location} · Nationwide delivery
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-ink-secondary">
            <Link href="/#catalog" className="transition hover:text-ink">
              Shelf
            </Link>
            <Link href="/quiz" className="transition hover:text-ink">
              Reading Quiz
            </Link>
            <a
              href={APP_CONSTANTS.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-ink"
            >
              WhatsApp
            </a>
            <a
              href={APP_CONSTANTS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-ink"
            >
              TikTok
            </a>
          </nav>
        </div>
      </div>

      <div className="border-t border-border-subtle/70 py-5">
        <div className="site-container flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-ink-muted">
            © 2026 Book Corner. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/login"
              className="text-[11px] text-ink-subtle transition hover:text-ink"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
