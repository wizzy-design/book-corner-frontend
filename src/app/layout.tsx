import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Corner — Independent Bookstore in Jos",
  description: "Thoughtfully chosen fiction, non-fiction, and reading essentials from our shelf in Jos, delivered nationwide across Nigeria.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">{children}</body>
    </html>
  );
}
