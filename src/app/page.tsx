import { Suspense } from "react";
import Hero from "@/components/Hero";
import Books from "@/components/Books";
import BooksSkeleton from "@/components/BooksSkeleton";
import GenreFilter from "@/components/GenreFilter";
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
  return (
    <div className="pt-2 pb-4">
      <GenreFilter tags={tags} />
    </div>
  );
}

export default function Home({ searchParams }: HomeProps) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 text-zinc-900">
      <Navbar showSearch />

      <Hero />

      <main id="catalog" className="flex-1">
        <div className="site-container pt-12">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-4">
            <div>
              <span className="inline-block text-xs font-semibold uppercase tracking-wider text-brand-pink-dark mb-1">
                Curated Catalog
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-zinc-900">
                Available Books
              </h2>
              <p className="mt-1 text-sm text-zinc-500">
                Explore our collection of handpicked titles and bestsellers.
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <div aria-hidden="true" className="flex gap-2 pt-2 pb-6">
                <div className="h-7 w-20 rounded-full bg-zinc-200/70 animate-pulse" />
                <div className="h-7 w-20 rounded-full bg-zinc-200/70 animate-pulse" />
                <div className="h-7 w-24 rounded-full bg-zinc-200/70 animate-pulse" />
              </div>
            }
          >
            <GenreFilterSection />
          </Suspense>
        </div>

        <Suspense fallback={<BooksSkeleton />}>
          <Books searchParams={searchParams} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
