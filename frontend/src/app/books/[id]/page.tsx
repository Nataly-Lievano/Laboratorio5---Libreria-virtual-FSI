"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  ShoppingCart,
  PackageCheck,
  Tablet,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { Book } from "@/types";
import { useCart } from "@/context/CartContext";

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { items, addToCart } = useCart();

  const [book, setBook] = useState<Book | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<{ book: Book }>(`/books/${id}`)
      .then((res) => setBook(res.book))
      .catch(() => setBook(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-96 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-stone-900">
          Libro no encontrado
        </h1>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-2 text-amber-700 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" /> Volver al catálogo
        </Link>
      </div>
    );
  }

  const isPhysical = book.format === "fisico";
  const outOfStock = isPhysical && book.stock <= 0;
  const ebookAlreadyInCart =
    !isPhysical && items.some((i) => i.book._id === book._id);

  const handleAdd = () => {
    const res = addToCart(book, quantity);
    if (res.ok) {
      setMessage("¡Libro agregado al carrito!");
    } else if (res.error) {
      setMessage(res.error);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-stone-600 hover:text-amber-700"
      >
        <ArrowLeft className="h-4 w-4" /> Volver al catálogo
      </Link>

      <div className="grid gap-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm md:grid-cols-12 md:p-8">
        <div className="md:col-span-5">
          <div className="aspect-[3/4] overflow-hidden rounded-2xl bg-stone-100">
            {book.coverImage ? (
              <img
                src={book.coverImage}
                alt={book.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-stone-400">
                <BookOpen className="h-20 w-20" />
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col md:col-span-7">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
              {book.genre}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                isPhysical
                  ? "bg-stone-900 text-white"
                  : "bg-emerald-600 text-white"
              }`}
            >
              {isPhysical ? (
                <>
                  <PackageCheck className="h-3.5 w-3.5" /> Libro Físico
                </>
              ) : (
                <>
                  <Tablet className="h-3.5 w-3.5" /> E-Book Digital
                </>
              )}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-stone-900">
            {book.title}
          </h1>
          <p className="mt-1 text-lg text-stone-600">por {book.author}</p>
          {book.isbn && (
            <p className="mt-1 text-xs text-stone-400">ISBN: {book.isbn}</p>
          )}

          <p className="mt-6 leading-relaxed text-stone-700">
            {book.description}
          </p>

          <div className="mt-8 rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-stone-900">
                ${book.price.toFixed(2)} USD
              </span>
              {isPhysical ? (
                <span
                  className={`text-sm font-semibold ${
                    outOfStock ? "text-red-600" : "text-stone-600"
                  }`}
                >
                  {outOfStock
                    ? "Agotado temporalmente"
                    : `${book.stock} unidades disponibles`}
                </span>
              ) : (
                <span className="text-sm font-semibold text-emerald-700">
                  Disponible para descarga inmediata tras el pago
                </span>
              )}
            </div>

            {!outOfStock && (
              <div className="mt-4 flex flex-wrap items-center gap-4">
                {isPhysical && (
                  <div className="flex items-center rounded-xl border border-stone-300 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-2 text-lg font-bold text-stone-700 hover:bg-stone-100"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(book.stock, q + 1))
                      }
                      className="px-3 py-2 text-lg font-bold text-stone-700 hover:bg-stone-100"
                    >
                      +
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  disabled={ebookAlreadyInCart}
                  onClick={handleAdd}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-amber-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-700"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {ebookAlreadyInCart ? "Ya en el carrito" : "Agregar al carrito"}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (ebookAlreadyInCart) {
                      router.push("/cart");
                      return;
                    }
                    const res = addToCart(book, quantity);
                    if (res.ok) router.push("/cart");
                    else if (res.error) setMessage(res.error);
                  }}
                  className="rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-800 hover:bg-stone-100"
                >
                  Comprar ahora
                </button>
              </div>
            )}

            {message && (
              <p className="mt-3 text-sm font-medium text-amber-800">
                {message}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
