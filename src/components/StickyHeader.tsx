"use client";

import { useEffect, useState, type ReactNode } from "react";

export default function StickyHeader({ children }: { children: ReactNode }) {
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setHasScrolled(window.scrollY > 4);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-background/90 backdrop-blur-md transition-colors duration-200 ${
        hasScrolled ? "border-border-subtle/80" : "border-transparent"
      }`}
    >
      {children}
    </header>
  );
}
