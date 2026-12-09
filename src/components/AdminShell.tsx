"use client";

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ExternalLink,
  Loader2,
  LogOut,
  Package,
  X,
} from "lucide-react";
import { RiGitbookLine } from "react-icons/ri";
import { clearAdminToken, getAdminToken } from "@/lib/adminAuth";

interface AdminShellProps {
  children: (token: string, handleUnauthorized: () => void) => ReactNode;
}

const emptySubscribe = () => () => {};

export default function AdminShell({ children }: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const token = useSyncExternalStore(emptySubscribe, getAdminToken, () => null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (isClient && !token) {
      router.replace("/admin/login");
    }
  }, [isClient, token, router]);

  const handleSignOut = useCallback(() => {
    clearAdminToken();
    router.replace("/admin/login");
  }, [router]);

  if (!isClient || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bookshop-pattern text-ink">
        <div className="flex items-center gap-2.5 text-sm text-ink-muted">
          <Loader2 className="h-4 w-4 animate-spin text-brand-pink-dark" />
          <span>Checking admin session...</span>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/admin/books", label: "Books", icon: BookOpen },
    { href: "/admin/orders", label: "Orders", icon: Package },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-bookshop-pattern text-foreground">
      <header className="sticky top-0 z-40 border-b border-border-subtle bg-surface-card/95 backdrop-blur-md">
        <div className="site-container flex h-16 items-center justify-between gap-4 md:grid md:grid-cols-[1fr_auto_1fr]">
          <Link
            href="/admin/books"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-2 shrink-0 justify-self-start"
          >
            <span className="font-serif text-xl tracking-tight text-ink">
              Book <span className="italic text-brand-pink-dark">Corner</span>
            </span>
            <span className="rounded-full bg-brand-pink px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-pink-dark">
              Admin
            </span>
          </Link>

          <nav
            aria-label="Admin navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-border-subtle/80 bg-surface-muted/70 p-1 justify-self-center"
          >
            {navItems.map(({ href, label, icon: Icon }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-ink text-white shadow-xs"
                      : "text-ink-secondary hover:bg-surface-card/70 hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden md:flex items-center gap-2 justify-self-end">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-ink-secondary transition hover:bg-surface-muted/70 hover:text-ink"
            >
              <span>Storefront</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </Link>

            <span className="h-4 w-px bg-border-subtle" aria-hidden="true" />

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-background px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="inline-flex md:hidden items-center justify-center rounded-lg p-1.5 text-brand-pink-dark transition hover:bg-brand-pink/30"
            aria-label={mobileMenuOpen ? "Close admin menu" : "Open admin menu"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <RiGitbookLine className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-x-0 top-16 bottom-0 z-30 bg-ink/20 backdrop-blur-[1px] md:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 top-full z-50 border-y border-border-subtle bg-surface-card shadow-lg md:hidden">
              <nav
                aria-label="Mobile admin navigation"
                className="site-container flex flex-col gap-1.5 py-4"
              >
                {navItems.map(({ href, label, icon: Icon }) => {
                  const isActive = pathname === href || pathname.startsWith(`${href}/`);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        isActive
                          ? "bg-ink text-white"
                          : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span>{label}</span>
                    </Link>
                  );
                })}

                <div className="my-1.5 border-t border-border-subtle" />

                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-ink-secondary transition hover:bg-surface-muted hover:text-ink"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span>Storefront</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleSignOut();
                  }}
                  className="inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-rose-700 transition hover:bg-rose-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </nav>
            </div>
          </>
        )}
      </header>

      <main className="flex-1 py-8 sm:py-10">
        <div className="site-container">{children(token, handleSignOut)}</div>
      </main>
    </div>
  );
}
