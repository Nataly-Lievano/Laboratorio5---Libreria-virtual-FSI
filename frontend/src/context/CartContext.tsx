"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Book, CartItem } from "@/types";

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  hasPhysicalItems: boolean;
  addToCart: (book: Book, quantity?: number) => { ok: boolean; error?: string };
  updateQuantity: (
    bookId: string,
    quantity: number
  ) => { ok: boolean; error?: string };
  removeFromCart: (bookId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);
const STORAGE_KEY = "libroya_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: CartItem[] = JSON.parse(saved);
        // Asegurar que cualquier e-book en el carrito tenga máximo 1 licencia
        const normalized = parsed.map((item) =>
          item.book.format === "electronico"
            ? { ...item, quantity: 1 }
            : item
        );
        setItems(normalized);
      }
    } catch {
      // Ignorar carrito corrupto
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    }
  }, [items, hydrated]);

  const addToCart = (book: Book, quantity = 1) => {
    if (!book.isActive) {
      return { ok: false, error: "Este libro no está disponible." };
    }
    const existing = items.find((i) => i.book._id === book._id);

    if (book.format === "electronico") {
      if (existing) {
        return {
          ok: false,
          error: "Este e-book ya está en tu carrito (1 licencia por compra).",
        };
      }
      setItems((prev) => [...prev, { book, quantity: 1 }]);
      return { ok: true };
    }

    const nextQty = (existing?.quantity || 0) + quantity;

    if (book.format === "fisico" && nextQty > book.stock) {
      return {
        ok: false,
        error: `Solo hay ${book.stock} unidades disponibles en stock.`,
      };
    }

    setItems((prev) => {
      if (existing) {
        return prev.map((i) =>
          i.book._id === book._id ? { ...i, book, quantity: nextQty } : i
        );
      }
      return [...prev, { book, quantity }];
    });
    return { ok: true };
  };

  const updateQuantity = (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return { ok: true };
    }
    const target = items.find((i) => i.book._id === bookId);
    if (!target) return { ok: false, error: "Libro no encontrado en carrito" };

    if (target.book.format === "electronico" && quantity > 1) {
      return {
        ok: false,
        error: "Solo se permite 1 licencia por libro electrónico.",
      };
    }

    if (target.book.format === "fisico" && quantity > target.book.stock) {
      return {
        ok: false,
        error: `Stock máximo disponible: ${target.book.stock}`,
      };
    }

    setItems((prev) =>
      prev.map((i) => (i.book._id === bookId ? { ...i, quantity } : i))
    );
    return { ok: true };
  };

  const removeFromCart = (bookId: string) => {
    setItems((prev) => prev.filter((i) => i.book._id !== bookId));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, i) => sum + i.book.price * i.quantity, 0).toFixed(2)
  );
  const hasPhysicalItems = items.some((i) => i.book.format === "fisico");

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        hasPhysicalItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de CartProvider");
  return ctx;
}
