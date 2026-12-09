import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let bookId: number | string | undefined;

  try {
    const body = (await request.json()) as { bookId?: number | string };
    bookId = body?.bookId;
  } catch {
    // Empty body is fine
  }

  revalidateTag("books", "max");
  revalidateTag("tags", "max");
  revalidatePath("/");
  revalidatePath("/sitemap.xml");

  if (bookId !== undefined && bookId !== null) {
    revalidateTag(`book-${bookId}`, "max");
    revalidatePath(`/books/${bookId}`);
  }

  return NextResponse.json({ revalidated: true });
}
