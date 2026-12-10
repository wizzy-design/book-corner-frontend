import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookById } from "@/lib/api";
import {
  buildBookJsonLd,
  buildBreadcrumbJsonLd,
  SITE_NAME,
  SITE_OG_IMAGE,
  truncateDescription,
} from "@/lib/seo";
import BookDetailPresentation from "@/components/BookDetailPresentation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";

interface BookPageProps {
  params: Promise<{
    id: string;
  }>;
}

export async function generateMetadata({ params }: BookPageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const book = await getBookById(id);
    const title = `${book.title} by ${book.author}`;
    const fullTitle = `${title} | ${SITE_NAME}`;
    const rawDescription =
      book.description?.trim() ||
      `Buy ${book.title} by ${book.author} at ${SITE_NAME} in Jos. Nationwide delivery across Nigeria.`;
    const description = truncateDescription(rawDescription);
    const canonical = `/books/${id}`;
    const tagNames = Array.isArray(book.tags)
      ? book.tags.map((t) => t.name).filter(Boolean)
      : [];

    return {
      title,
      description,
      keywords: [book.title, book.author, ...tagNames, SITE_NAME, "buy books Nigeria"],
      alternates: {
        canonical,
      },
      openGraph: {
        type: "book",
        url: canonical,
        title: fullTitle,
        description,
        authors: book.author ? [book.author] : undefined,
        tags: tagNames.length > 0 ? tagNames : undefined,
        images: book.image_url
          ? [
              {
                url: book.image_url,
                alt: `${book.title} by ${book.author}`,
              },
            ]
          : [
              {
                url: SITE_OG_IMAGE,
                alt: `${book.title} by ${book.author}`,
              },
            ],
      },
      twitter: {
        card: "summary_large_image",
        title: fullTitle,
        description,
        images: [book.image_url || SITE_OG_IMAGE],
      },
    };
  } catch {
    return {
      title: "Book Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }
}

async function BookDetailContent({ params }: BookPageProps) {
  const { id } = await params;

  let book = null;
  try {
    book = await getBookById(id);
  } catch {
    notFound();
  }

  if (!book) {
    notFound();
  }

  return (
    <div className="site-container my-auto">
      <JsonLd
        data={[
          buildBookJsonLd(book),
          buildBreadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Catalog", path: "/#catalog" },
            { name: book.title, path: `/books/${book.id}` },
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="mb-8">
        <ol className="flex items-center gap-2 text-xs text-zinc-500">
          <li>
            <Link href="/" className="hover:text-zinc-900 transition">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/#catalog" className="hover:text-zinc-900 transition">
              Catalog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-zinc-800 truncate max-w-xs sm:max-w-md">
            {book.title}
          </li>
        </ol>
      </nav>

      <BookDetailPresentation book={book} />
    </div>
  );
}

function BookDetailSkeleton() {
  return (
    <div className="site-container my-auto animate-pulse" aria-busy="true" aria-label="Loading book details">
      <div className="mb-8 h-4 w-48 rounded bg-zinc-200" />
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
        <div className="lg:col-span-5">
          <div className="aspect-[1/1.05] w-full rounded-3xl bg-brand-pink/60" />
        </div>
        <div className="lg:col-span-7 space-y-4">
          <div className="h-6 w-24 rounded-full bg-zinc-200" />
          <div className="h-10 w-3/4 rounded bg-zinc-200" />
          <div className="h-5 w-1/3 rounded bg-zinc-200" />
          <div className="h-14 w-full rounded bg-zinc-200" />
          <div className="h-28 w-full rounded bg-zinc-200" />
        </div>
      </div>
    </div>
  );
}

export default function BookPage({ params }: BookPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-bookshop-pattern text-ink">
      <Navbar showBackToCatalog />

      <main className="flex-1 flex flex-col py-10 sm:py-16">
        <Suspense fallback={<BookDetailSkeleton />}>
          <BookDetailContent params={params} />
        </Suspense>
      </main>

      <Footer />
    </div>
  );
}
