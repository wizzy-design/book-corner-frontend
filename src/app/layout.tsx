import type { Metadata } from "next";
import { CartProvider } from "@/context/CartContext";
import { ShortlistProvider } from "@/context/ShortlistContext";
import CartDrawer from "@/components/CartDrawer";
import ShortlistDrawer from "@/components/ShortlistDrawer";
import "./globals.css";

export const metadata: Metadata = {
  title: "Book Corner — Independent Bookstore in Jos",
  description: "Thoughtfully chosen fiction, non-fiction, and reading essentials from our shelf in Jos, delivered nationwide across Nigeria.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-bookshop-pattern text-foreground">
        <CartProvider>
          <ShortlistProvider>
            {children}
            <CartDrawer />
            <ShortlistDrawer />
          </ShortlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
