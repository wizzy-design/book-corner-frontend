import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="border-b border-border-subtle/80 py-10 sm:py-14 lg:py-16">
      <div className="site-container">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Editorial Copy & Actions */}
          <div className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-ink-muted">
              Jos, Nigeria · Nationwide Delivery
            </p>

            <h1 className="mt-4 font-serif text-4xl font-normal leading-[1.08] tracking-[-0.02em] text-ink sm:text-5xl lg:text-[3.5rem]">
              Good books, thoughtfully{" "}
              <em className="italic text-brand-pink-dark">chosen</em> and
              fairly priced.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-secondary sm:text-[1.05rem]">
              Fiction, non-fiction, and everyday reading essentials — shipped
              from our shelf in Jos to doorsteps across Nigeria.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-background transition hover:bg-ink/90 active:scale-95"
              >
                <span>Browse the shelf</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>

              <Link
                href="/quiz"
                className="group inline-flex items-center gap-1.5 border-b border-border-subtle pb-0.5 text-sm font-medium text-ink-secondary transition hover:border-ink hover:text-ink"
              >
                <span>Not sure what to read? Take the quiz</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border-subtle/80 pt-6 text-xs text-ink-muted">
              <span>Pickup in Rock Haven, Jos</span>
              <span aria-hidden="true">·</span>
              <span>Nationwide delivery</span>
              <span aria-hidden="true">·</span>
              <span>Easy WhatsApp ordering</span>
            </div>
          </div>

          {/* Right Column: Clean Editorial Mat Frame */}
          <div className="lg:col-span-5">
            <div className="rounded-[28px] border border-brand-pink-dark/15 bg-brand-pink p-3 shadow-[0_14px_38px_-16px_rgba(28,25,23,0.14)] sm:p-4">
              <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-ink/5 shadow-sm">
                <video
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-hidden="true"
                  className="h-full w-full object-cover"
                >
                  <source
                    src="https://res.cloudinary.com/dvjslohdt/video/upload/v1794380405/hero_kntoeu.mp4"
                    type="video/mp4"
                  />
                </video>
              </div>

              <div className="mt-3 flex items-center justify-between px-1.5 text-[11px] text-ink-muted">
                <span>Inside the corner</span>
                <span>Rock Haven, Jos</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
