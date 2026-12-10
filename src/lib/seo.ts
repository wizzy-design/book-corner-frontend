import { APP_CONSTANTS } from "@/constants";
import type { Book } from "@/models/book";

export const SITE_NAME = "Book Corner";
export const SITE_TITLE = "Book Corner — Independent Bookstore in Jos";
export const SITE_DESCRIPTION =
  "Thoughtfully chosen fiction, non-fiction, and reading essentials from our shelf in Jos, delivered nationwide across Nigeria.";
export const SITE_OG_IMAGE =
  "https://res.cloudinary.com/dvjslohdt/image/upload/v1796910151/screencapture-book-cornerr-vercel-app-2026-12-10-11_59_01_gr3kqa.png";

export function getSiteUrl(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, "");
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL.replace(/\/+$/, "")}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/+$/, "")}`;
  }
  return process.env.NODE_ENV === "development"
    ? "http://localhost:3000"
    : "https://bookcorner.ng";
}

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function truncateDescription(text: string, maxLength = 160): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxLength - 1).trimEnd()}…`;
}

export function buildBookStoreJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BookStore",
    "@id": `${siteUrl}/#bookstore`,
    name: SITE_NAME,
    url: siteUrl,
    description: SITE_DESCRIPTION,
    telephone: APP_CONSTANTS.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Rock Haven, Utan",
      addressLocality: "Jos",
      addressRegion: "Plateau State",
      addressCountry: "NG",
    },
    areaServed: {
      "@type": "Country",
      name: "Nigeria",
    },
    sameAs: [APP_CONSTANTS.tiktok],
    hasMap: APP_CONSTANTS.locationUrl,
    currenciesAccepted: "NGN",
    paymentAccepted: "Cash, Bank Transfer, Card, Paystack",
  };
}

export function buildWebSiteJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: SITE_NAME,
    url: siteUrl,
    description: SITE_DESCRIPTION,
    publisher: {
      "@id": `${siteUrl}/#bookstore`,
    },
    creator: {
      "@type": "Person",
      name: "Wisdom Mighty Ochei",
      url: "https://devbymighty.com",
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${siteUrl}/?query={search_term_string}#catalog`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function buildBookJsonLd(book: Book) {
  const siteUrl = getSiteUrl();
  const bookUrl = `${siteUrl}/books/${book.id}`;
  const safePrice =
    typeof book.price === "number" && Number.isFinite(book.price) ? book.price : 0;
  const safeStock =
    typeof book.stock === "number" && Number.isFinite(book.stock) ? book.stock : 0;
  const genres = Array.isArray(book.tags)
    ? book.tags.map((t) => t.name).filter(Boolean)
    : [];

  return {
    "@context": "https://schema.org",
    "@type": ["Book", "Product"],
    "@id": `${bookUrl}#book`,
    name: book.title,
    url: bookUrl,
    sku: `BC-${book.id}`,
    author: {
      "@type": "Person",
      name: book.author || "Unknown Author",
    },
    description:
      book.description?.trim() ||
      `Buy ${book.title} by ${book.author} at ${SITE_NAME}.`,
    ...(book.image_url ? { image: [book.image_url] } : {}),
    ...(genres.length > 0 ? { genre: genres } : {}),
    offers: {
      "@type": "Offer",
      url: bookUrl,
      priceCurrency: "NGN",
      price: safePrice,
      availability:
        safeStock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: {
        "@type": "BookStore",
        "@id": `${siteUrl}/#bookstore`,
        name: SITE_NAME,
      },
    },
  };
}

export function buildBreadcrumbJsonLd(
  items: Array<{ name: string; path: string }>
) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.path.startsWith("http") ? item.path : `${siteUrl}${item.path}`,
    })),
  };
}

export function buildBookListJsonLd(books: Book[]) {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: books.map((book, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}/books/${book.id}`,
      name: book.title,
    })),
  };
}
