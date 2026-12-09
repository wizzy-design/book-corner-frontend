"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Book } from "@/models/book";

const SHORTLIST_STORAGE_KEY = "bookcorner_shortlist_v1";
const EMPTY_ITEMS: ShortlistItem[] = [];

export interface ShortlistItem {
  bookId: number;
  title: string;
  author: string;
  price: number;
  imageUrl?: string;
  stock: number;
}

interface ShortlistContextValue {
  items: ShortlistItem[];
  totalItems: number;
  isHydrated: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addBook: (book: Book) => void;
  removeBook: (bookId: number) => void;
  toggleBook: (book: Book) => void;
  isShortlisted: (bookId: number) => boolean;
  clearShortlist: () => void;
}

const ShortlistContext = createContext<ShortlistContextValue | undefined>(undefined);

function sanitizeStoredItems(raw: unknown): ShortlistItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ShortlistItem =>
        typeof item === "object" &&
        item !== null &&
        typeof item.bookId === "number" &&
        typeof item.title === "string" &&
        typeof item.price === "number"
    )
    .map((item) => ({
      ...item,
      author: typeof item.author === "string" ? item.author : "Unknown Author",
      stock: typeof item.stock === "number" && item.stock >= 0 ? item.stock : 0,
    }));
}

function toShortlistItem(book: Book): ShortlistItem {
  return {
    bookId: book.id,
    title: book.title || "Untitled Book",
    author: book.author || "Unknown Author",
    price: typeof book.price === "number" && Number.isFinite(book.price) ? book.price : 0,
    imageUrl: book.image_url,
    stock: typeof book.stock === "number" && Number.isFinite(book.stock) ? book.stock : 0,
  };
}

const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedSnapshot: ShortlistItem[] = EMPTY_ITEMS;

function subscribeShortlist(callback: () => void): () => void {
  listeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === SHORTLIST_STORAGE_KEY) {
      callback();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }
  return () => {
    listeners.delete(callback);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function getShortlistSnapshot(): ShortlistItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(SHORTLIST_STORAGE_KEY);
    if (raw === cachedRaw) return cachedSnapshot;
    cachedRaw = raw;
    cachedSnapshot = raw ? sanitizeStoredItems(JSON.parse(raw)) : EMPTY_ITEMS;
    return cachedSnapshot;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): ShortlistItem[] {
  return EMPTY_ITEMS;
}

function writeShortlist(nextItems: ShortlistItem[]): void {
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    cachedSnapshot = nextItems;
    window.localStorage.setItem(SHORTLIST_STORAGE_KEY, serialized);
  } catch {
    // Ignore storage quota errors
  }
  listeners.forEach((listener) => listener());
}

const emptySubscribe = () => () => {};

export function ShortlistProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeShortlist,
    getShortlistSnapshot,
    getServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addBook = useCallback((book: Book) => {
    if (!book?.id) return;
    const current = getShortlistSnapshot();
    if (current.some((item) => item.bookId === book.id)) return;
    writeShortlist([...current, toShortlistItem(book)]);
  }, []);

  const removeBook = useCallback((bookId: number) => {
    const current = getShortlistSnapshot();
    writeShortlist(current.filter((item) => item.bookId !== bookId));
  }, []);

  const toggleBook = useCallback((book: Book) => {
    if (!book?.id) return;
    const current = getShortlistSnapshot();
    if (current.some((item) => item.bookId === book.id)) {
      writeShortlist(current.filter((item) => item.bookId !== book.id));
    } else {
      writeShortlist([...current, toShortlistItem(book)]);
    }
  }, []);

  const isShortlisted = useCallback(
    (bookId: number) => items.some((item) => item.bookId === bookId),
    [items]
  );

  const clearShortlist = useCallback(() => {
    writeShortlist(EMPTY_ITEMS);
  }, []);

  const value = useMemo<ShortlistContextValue>(
    () => ({
      items,
      totalItems: items.length,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addBook,
      removeBook,
      toggleBook,
      isShortlisted,
      clearShortlist,
    }),
    [
      items,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addBook,
      removeBook,
      toggleBook,
      isShortlisted,
      clearShortlist,
    ]
  );

  return (
    <ShortlistContext.Provider value={value}>{children}</ShortlistContext.Provider>
  );
}

export function useShortlist(): ShortlistContextValue {
  const ctx = useContext(ShortlistContext);
  if (!ctx) {
    throw new Error("useShortlist must be used within a ShortlistProvider");
  }
  return ctx;
}
