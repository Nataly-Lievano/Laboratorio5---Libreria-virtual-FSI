"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BookOpen, ShoppingCart, Tablet, PackageCheck } from "lucide-react";
import { Book } from "@/types";
import { useCart } from "@/context/CartContext";

export function BookCard({ book }: { book: Book }) {
  const { items, addToCart } = useCart();
  const [feedback, setFeedback] = useState<string | null>(null);

  const isPhysical = book.format === "fisico";
  const outOfStock = isPhysical && book.stock <= 0;
  const ebookAlreadyInCart =
    !isPhysical && items.some((i) => i.book._id === book._id);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    const res = addToCart(book, 1);
    if (res.ok) {
      setFeedback("Agregado");
      setTimeout(() => setFeedback(null), 1500);
    } else if (res.error) {
      setFeedback(res.error);
      setTimeout(() => setFeedback(null), 2500);
    }
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/books/${book._id}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-stone-100"
      >
        {book.coverImage ? (
          <img
            src={book.coverImage}
            alt={book.title}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-stone-400">
            <BookOpen className="h-14 w-14" />
          </div>
        )}

        <span
          className={`absolute left-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm ${
            isPhysical
              ? "bg-stone-900/85 text-white"
              : "bg-emerald-600/90 text-white"
          }`}
        >
          {isPhysical ? (
            <>
              <PackageCheck className="h-3.5 w-3.5" /> Físico
            </>
          ) : (
            <>
              <Tablet className="h-3.5 w-3.5" /> E-Book
            </>
          )}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          {book.genre}
        </span>
        <Link
          href={`/books/${book._id}`}
          className="mt-1 line-clamp-1 text-base font-bold text-stone-900 hover:text-amber-700"
        >
          {book.title}
        </Link>
        <p className="text-sm text-stone-600">{book.author}</p>

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-extrabold text-stone-900">
              ${book.price.toFixed(2)}
            </span>
            {isPhysical ? (
              <span
                className={`text-xs font-medium ${
                  outOfStock ? "text-red-600" : "text-stone-500"
                }`}
              >
                {outOfStock ? "Agotado" : `${book.stock} disp.`}
              </span>
            ) : (
              <span className="text-xs font-medium text-emerald-700">
                Descarga inmediata
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            disabled={outOfStock || ebookAlreadyInCart}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-700"
          >
            <ShoppingCart className="h-4 w-4" />
            {outOfStock
              ? "Sin stock"
              : ebookAlreadyInCart
              ? "Ya en el carrito"
              : feedback || "Agregar al carrito"}
          </button>
        </div>
      </div>
    </div>
  );
}
