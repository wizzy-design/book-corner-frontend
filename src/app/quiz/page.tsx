import { Suspense } from "react";
import type { Metadata } from "next";
import type { QuizQuestion } from "@/models/quiz";
import { getQuizQuestions } from "@/lib/api";
import { getSiteUrl, SITE_NAME, SITE_OG_IMAGE } from "@/lib/seo";
import QuizWizard from "@/components/QuizWizard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";

const quizDescription =
  "Answer a few quick questions to receive deterministic, personalized book recommendations tailored to your reading vibe.";

export const metadata: Metadata = {
  title: "Book Recommendation Quiz",
  description: quizDescription,
  alternates: {
    canonical: "/quiz",
  },
  openGraph: {
    type: "website",
    url: "/quiz",
    title: `Book Recommendation Quiz | ${SITE_NAME}`,
    description: quizDescription,
    images: [
      {
        url: SITE_OG_IMAGE,
        alt: `Book Recommendation Quiz | ${SITE_NAME}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Book Recommendation Quiz | ${SITE_NAME}`,
    description: quizDescription,
    images: [SITE_OG_IMAGE],
  },
};

async function QuizContent() {
  let questions: QuizQuestion[] = [];
  try {
    const res = await getQuizQuestions();
    questions = Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    console.error("Failed to load quiz questions:", error);
  }

  return <QuizWizard questions={questions} />;
}

function QuizSkeleton() {
  return (
    <div className="mx-auto max-w-2xl animate-pulse" aria-busy="true" aria-label="Loading quiz questions">
      <div className="mb-6 rounded-2xl border border-zinc-200 bg-white p-6">
        <div className="flex justify-between mb-3">
          <div className="h-3 w-24 rounded bg-zinc-200" />
          <div className="h-3 w-20 rounded bg-zinc-200" />
        </div>
        <div className="h-2 w-full rounded-full bg-zinc-100" />
      </div>
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 sm:p-10">
        <div className="h-3 w-16 rounded bg-zinc-200 mb-3" />
        <div className="h-7 w-3/4 rounded bg-zinc-200 mb-8" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 w-full rounded-2xl bg-zinc-100" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function QuizPage() {
  const siteUrl = getSiteUrl();
  return (
    <div className="flex min-h-screen flex-col bg-bookshop-pattern text-ink">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: `Book Recommendation Quiz | ${SITE_NAME}`,
          url: `${siteUrl}/quiz`,
          description: quizDescription,
          isPartOf: { "@id": `${siteUrl}/#website` },
        }}
      />
      <Navbar showQuizLink={false} showBackToCatalog />

      <main className="flex-1 flex flex-col py-8 sm:py-12">
        <div className="site-container my-auto">
          <Suspense fallback={<QuizSkeleton />}>
            <QuizContent />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
