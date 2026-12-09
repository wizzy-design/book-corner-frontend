import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  description:
    "Complete your Book Corner order with Pay on Delivery or Paystack.",
  alternates: {
    canonical: "/checkout",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function CheckoutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-bookshop-pattern text-foreground">
      <Navbar showBackToCatalog />

      <main className="flex-1 flex flex-col py-10 sm:py-16">
        <div className="site-container my-auto">
          <CheckoutForm />
        </div>
      </main>

      <Footer />
    </div>
  );
}
