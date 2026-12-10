import type { Metadata } from "next";
import { CartProvider } from "@/context/CartContext";
import { ShortlistProvider } from "@/context/ShortlistContext";
import CartDrawer from "@/components/CartDrawer";
import ShortlistDrawer from "@/components/ShortlistDrawer";
import {
  getSiteUrl,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_OG_IMAGE,
  SITE_TITLE,
} from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "Book Corner",
    "bookstore in Jos",
    "buy books online Nigeria",
    "independent bookstore Nigeria",
    "novels in Jos",
    "fiction",
    "non-fiction",
    "nationwide book delivery Nigeria",
  ],
  authors: [
    { name: SITE_NAME },
    { name: "Wisdom Mighty Ochei", url: "https://devbymighty.com" },
  ],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  openGraph: {
    type: "website",
    locale: "en_NG",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: "/",
    images: [
      {
        url: SITE_OG_IMAGE,
        alt: SITE_TITLE,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [SITE_OG_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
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
