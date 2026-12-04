"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { Tag } from "@/models/tag";

interface GenreFilterProps {
  tags: Tag[];
  selectedGenre?: string;
}

export default function GenreFilter({ tags, selectedGenre }: GenreFilterProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeGenre = selectedGenre ?? searchParams.get("genre") ?? "";
  const safeTags = Array.isArray(tags) ? tags : [];

  const handleSelectGenre = (genreName: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (genreName) {
      params.set("genre", genreName);
    } else {
      params.delete("genre");
    }
    params.set("page", "1");
    router.push(`${pathname}?${params.toString()}#catalog`, { scroll: false });
  };

  return (
    <nav aria-label="Filter books by genre" className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      <button
        type="button"
        onClick={() => handleSelectGenre("")}
        aria-pressed={!activeGenre}
        className={`rounded-full border px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
          !activeGenre
            ? "border-ink bg-ink text-background"
            : "border-border-subtle bg-surface-card text-ink-secondary shadow-[0_1px_2px_rgba(28,25,23,0.04)] hover:border-ink/40 hover:text-ink"
        }`}
      >
        All
      </button>

      {safeTags.map((tag) => {
        const isSelected = activeGenre.toLowerCase() === tag.name.toLowerCase();
        return (
          <button
            type="button"
            key={tag.id}
            onClick={() => handleSelectGenre(tag.name)}
            aria-pressed={isSelected}
            className={`rounded-full border px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
              isSelected
                ? "border-ink bg-ink text-background"
                : "border-border-subtle bg-surface-card text-ink-secondary shadow-[0_1px_2px_rgba(28,25,23,0.04)] hover:border-ink/40 hover:text-ink"
            }`}
          >
            {tag.name}
          </button>
        );
      })}
    </nav>
  );
}
