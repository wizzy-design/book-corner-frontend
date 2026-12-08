import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Hero from "@/components/Hero";
import Books from "@/components/Books";
import BooksSkeleton from "@/components/BooksSkeleton";
import GenreFilter from "@/components/GenreFilter";
import CatalogSearch from "@/components/CatalogSearch";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getTags } from "@/lib/api";

interface HomeProps {
  searchParams: Promise<{
    query?: string;
    genre?: string;
    page?: string;
  }>;
}

async function GenreFilterSection() {
  const tags = await getTags().catch(() => []);
  if (!Array.isArray(tags) || tags.length === 0) {
    return null;
  }
  return <GenreFilter tags={tags} />;
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <div className="flex min-h-screen flex-col bg-bookshop-pattern text-ink">
      <Navbar />

      <Hero />

      <main id="catalog" className="flex-1">
        <div className="site-container pt-10 sm:pt-14 pb-2">
          <h2 className="text-2xl font-normal tracking-tight text-ink sm:text-3xl">
            On the shelf
          </h2>

          <div className="mt-4 w-full sm:max-w-md">
            <Suspense
              fallback={
                <div
                  aria-hidden="true"
                  className="h-10 w-full rounded-full border border-border-subtle bg-surface-card"
                />
              }
            >
              <CatalogSearch />
            </Suspense>
          </div>

          <div className="mt-4 border-b border-border-subtle/80 pb-2">
            <Suspense
              fallback={
                <div aria-hidden="true" className="flex gap-2 pb-2">
                  <div className="h-8 w-16 rounded-full bg-surface-muted animate-pulse" />
                  <div className="h-8 w-24 rounded-full bg-surface-muted animate-pulse" />
                  <div className="h-8 w-24 rounded-full bg-surface-muted animate-pulse" />
                </div>
              }
            >
              <GenreFilterSection />
            </Suspense>
          </div>
        </div>

        <Suspense fallback={<BooksSkeleton />}>
          <Books searchParams={searchParams} />
        </Suspense>

        <section className="site-container pb-16 pt-6">
          <div className="flex flex-col gap-6 rounded-2xl border border-border-subtle bg-surface-card px-6 py-8 shadow-[0_8px_28px_-14px_rgba(28,25,23,0.12)] sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-10">
            <div className="max-w-lg">
              <h2 className="text-2xl font-normal tracking-tight text-ink sm:text-[1.75rem]">
                Still deciding on your next read?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Answer a few quick questions about your mood and we&apos;ll pull matching titles from our shelf.
              </p>
            </div>
            <Link
              href="/quiz"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-background transition hover:bg-ink/90 sm:self-auto"
            >
              <span>Take the reading quiz</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
