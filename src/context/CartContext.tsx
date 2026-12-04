"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Book } from "@/models/book";

const CART_STORAGE_KEY = "bookcorner_cart_v1";

export interface CartItem {
  bookId: number;
  title: string;
  author: string;
  price: number;
  imageUrl?: string;
  stock: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isHydrated: boolean;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (book: Book, quantity?: number) => void;
  updateQuantity: (bookId: number, quantity: number) => void;
  removeItem: (bookId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function sanitizeStoredItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is CartItem =>
        typeof item === "object" &&
        item !== null &&
        typeof item.bookId === "number" &&
        typeof item.title === "string" &&
        typeof item.price === "number" &&
        typeof item.quantity === "number" &&
        item.quantity > 0
    )
    .map((item) => ({
      ...item,
      author: typeof item.author === "string" ? item.author : "Unknown Author",
      stock: typeof item.stock === "number" && item.stock >= 0 ? item.stock : 99,
      quantity: Math.max(1, Math.floor(item.quantity)),
    }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setItems(sanitizeStoredItems(parsed));
      }
    } catch {
      // Ignore corrupted localStorage
    } finally {
      hasLoadedRef.current = true;
      setIsHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hasLoadedRef.current) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((book: Book, quantity: number = 1) => {
    const safeStock =
      typeof book.stock === "number" && Number.isFinite(book.stock) ? book.stock : 0;
    if (safeStock <= 0) return;

    const addQty = Math.max(1, Math.floor(quantity));
    const safePrice =
      typeof book.price === "number" && Number.isFinite(book.price) ? book.price : 0;

    setItems((prev) => {
      const existing = prev.find((item) => item.bookId === book.id);
      if (existing) {
        const nextQty = Math.min(safeStock, existing.quantity + addQty);
        return prev.map((item) =>
          item.bookId === book.id
            ? {
                ...item,
                title: book.title || item.title,
                author: book.author || item.author,
                price: safePrice,
                imageUrl: book.image_url ?? item.imageUrl,
                stock: safeStock,
                quantity: nextQty,
              }
            : item
        );
      }

      return [
        ...prev,
        {
          bookId: book.id,
          title: book.title || "Untitled Book",
          author: book.author || "Unknown Author",
          price: safePrice,
          imageUrl: book.image_url,
          stock: safeStock,
          quantity: Math.min(safeStock, addQty),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((bookId: number, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.bookId !== bookId));
      return;
    }

    setItems((prev) =>
      prev.map((item) => {
        if (item.bookId !== bookId) return item;
        const maxQty = item.stock > 0 ? item.stock : 1;
        return {
          ...item,
          quantity: Math.min(maxQty, Math.max(1, Math.floor(quantity))),
        };
      })
    );
  }, []);

  const removeItem = useCallback((bookId: number) => {
    setItems((prev) => prev.filter((item) => item.bookId !== bookId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      isHydrated,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
