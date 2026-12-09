import type { MetadataRoute } from "next";
import { getBooks, getTags } from "@/lib/api";
import { getSiteUrl } from "@/lib/seo";
import type { Book } from "@/models/book";

async function fetchAllPublishedBooks(): Promise<Book[]> {
  const limit = 100;
  const maxPages = 50;
  const books: Book[] = [];

  for (let page = 1; page <= maxPages; page++) {
    const res = await getBooks({ page, limit });
    const batch = Array.isArray(res?.data) ? res.data : [];
    books.push(...batch);

    const total = typeof res?.total === "number" ? res.total : books.length;
    if (batch.length === 0 || books.length >= total) {
      break;
    }
  }

  return books;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${siteUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${siteUrl}/quiz`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const [booksResult, tagsResult] = await Promise.allSettled([
    fetchAllPublishedBooks(),
    getTags(),
  ]);

  const genreEntries: MetadataRoute.Sitemap =
    tagsResult.status === "fulfilled" && Array.isArray(tagsResult.value)
      ? tagsResult.value
          .filter((tag) => Boolean(tag?.name?.trim()))
          .map((tag) => ({
            url: `${siteUrl}/?genre=${encodeURIComponent(tag.name.trim())}`,
            lastModified: now,
            changeFrequency: "daily" as const,
            priority: 0.7,
          }))
      : [];

  const bookEntries: MetadataRoute.Sitemap =
    booksResult.status === "fulfilled"
      ? booksResult.value.map((book) => {
          const rawDate = book.updated_at || book.created_at;
          const parsedDate = rawDate ? new Date(rawDate) : now;
          const lastModified = Number.isNaN(parsedDate.getTime())
            ? now
            : parsedDate;

          return {
            url: `${siteUrl}/books/${book.id}`,
            lastModified,
            changeFrequency: "weekly" as const,
            priority: 0.9,
          };
        })
      : [];

  return [...staticEntries, ...genreEntries, ...bookEntries];
}
