import Link from "next/link";
import { MapPin, Sparkles, Truck } from "lucide-react";
import { APP_CONSTANTS } from "@/constants";

const HERO_VIDEO_SRC =
  "https://res.cloudinary.com/dvjslohdt/video/upload/f_auto,q_auto:good,w_900,c_limit/v1796400737/Book_corner_hero_slowed_o91zmd.mp4";
const HERO_VIDEO_POSTER =
  "https://res.cloudinary.com/dvjslohdt/video/upload/so_0,f_auto,q_auto,w_900,c_limit/v1796400737/Book_corner_hero_slowed_o91zmd.jpg";

export default function Hero() {
  return (
    <section className="py-10 sm:py-14 lg:py-16">
      <div className="site-container">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Copy & Actions */}
          <div className="lg:col-span-7">
            <h1 className="font-display! text-[2.6rem] font-medium leading-[1.04] tracking-[-0.025em] text-ink [font-variation-settings:'opsz'_144] sm:text-6xl lg:text-[4.25rem]">
              Beat{" "}
              <em className="font-normal italic text-brand-pink-dark">
                brain rot
              </em>{" "}
              with a book today.
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-ink-secondary sm:text-lg">
              Novels, non-fiction and more at fair prices. Order in a few taps
              and we&apos;ll deliver anywhere in Nigeria.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4.5">
              <a
                href="#catalog"
                className="inline-flex h-10 items-center justify-center rounded-full bg-ink px-5 text-[13px] font-semibold text-background shadow-xs transition hover:bg-ink/90 active:scale-[0.97]"
              >
                Pick your next read
              </a>

              <Link
                href="/quiz"
                className="group inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-brand-pink-dark/40 bg-brand-pink/50 px-4 text-[13px] font-medium text-brand-pink-dark transition hover:border-brand-pink-dark/60 hover:bg-brand-pink/80 active:scale-[0.97]"
              >
                <Sparkles
                  className="h-3.5 w-3.5 text-brand-pink-dark transition-transform duration-300 group-hover:rotate-12"
                  aria-hidden="true"
                />
                Help me choose
              </Link>
            </div>

            <ul className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-muted">
              <li className="inline-flex items-center gap-2">
                <Truck
                  className="h-4 w-4 text-brand-pink-dark"
                  aria-hidden="true"
                />
                Nationwide delivery
              </li>
              <li>
                <a
                  href={APP_CONSTANTS.locationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 underline-offset-4 transition hover:text-ink hover:underline"
                >
                  <MapPin
                    className="h-4 w-4 text-brand-pink-dark"
                    aria-hidden="true"
                  />
                  Rock Haven, Jos
                </a>
              </li>
            </ul>
          </div>

          {/* Modern Book Mockup */}
          <div className="lg:col-span-5">
            <div className="relative isolate mx-auto max-w-md px-2 pb-8 [perspective:1600px]">
              {/* Soft blush glow */}
              <div
                className="pointer-events-none absolute -inset-6 -z-10 rounded-full bg-brand-pink blur-3xl opacity-80"
                aria-hidden="true"
              />

              {/* Floor shadow */}
              <div
                className="pointer-events-none absolute bottom-2 left-10 right-6 h-6 rounded-[50%] bg-ink/25 blur-xl"
                aria-hidden="true"
              />

              <div className="relative transition-transform duration-700 ease-out [transform:rotateY(-14deg)_rotateX(4deg)] hover:[transform:rotateY(-5deg)_rotateX(1deg)]">
                {/* Page block */}
                <div
                  className="absolute -right-3 top-2 bottom-2 w-4 rounded-r-md shadow-[inset_-2px_0_4px_rgba(0,0,0,0.06)]"
                  style={{
                    background:
                      "repeating-linear-gradient(90deg, var(--book-page) 0px, var(--book-page) 2px, var(--book-page-border) 2px, var(--book-page-border) 3px)",
                  }}
                  aria-hidden="true"
                />

                {/* Cover */}
                <div className="relative aspect-[5/4] w-full overflow-hidden rounded-l-[5px] rounded-r-xl bg-ink/10 shadow-[0_30px_60px_-24px_rgba(28,25,23,0.45),0_12px_24px_-12px_rgba(201,59,96,0.25)]">
                  <video
                    src={HERO_VIDEO_SRC}
                    poster={HERO_VIDEO_POSTER}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                    className="h-full w-full object-cover"
                  />

                  {/* Spine hinge */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 w-8"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(0,0,0,0.38) 0px, rgba(255,255,255,0.22) 5px, rgba(0,0,0,0.14) 10px, rgba(255,255,255,0.08) 16px, transparent 32px)",
                    }}
                    aria-hidden="true"
                  />

                  {/* Gloss */}
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-white/25"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/10"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
