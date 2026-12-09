"use client";

import { Heart } from "lucide-react";
import { useShortlist } from "@/context/ShortlistContext";

export default function ShortlistButton() {
  const { totalItems, isHydrated, openDrawer } = useShortlist();

  if (!isHydrated || totalItems === 0) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={openDrawer}
      className="group relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-surface-card text-ink transition hover:border-brand-pink-dark/40 hover:bg-brand-pink/40 active:scale-95"
      aria-label={`Open reading shortlist (${totalItems} saved)`}
      title="Saved shortlist"
    >
      <Heart className="h-4 w-4 fill-brand-pink-dark text-brand-pink-dark transition-transform duration-200 group-hover:scale-110" aria-hidden="true" />
      <span className="absolute top-0 right-0 translate-x-1/4 -translate-y-1/4 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[10px] font-bold text-white ring-2 ring-surface-card">
        {totalItems}
      </span>
    </button>
  );
}
