export async function triggerCatalogRevalidation(
  bookId?: number | string
): Promise<void> {
  try {
    await fetch("/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bookId !== undefined ? { bookId } : {}),
    });
  } catch {
    // Best-effort cache invalidation
  }
}
