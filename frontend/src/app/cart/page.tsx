"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Trash2, ShoppingBag, ArrowRight, BookOpen } from "lucide-react";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
  const { items, subtotal, hasPhysicalItems, updateQuantity, removeFromCart } =
    useCart();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-14 w-14 text-stone-400" />
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Tu carrito está vacío
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Explora nuestro catálogo y agrega libros físicos o e-books.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-amber-700 px-6 py-3 text-sm font-semibold text-white hover:bg-amber-800"
        >
          Ir al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-extrabold text-stone-900">
        Tu Carrito de Compras
      </h1>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map(({ book, quantity }) => (
            <div
              key={book._id}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="h-24 w-18 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                {book.coverImage ? (
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-stone-400">
                    <BookOpen className="h-6 w-6" />
                  </div>
                )}
              </div>

              <div className="flex-1">
                <Link
                  href={`/books/${book._id}`}
                  className="font-bold text-stone-900 hover:text-amber-700"
                >
                  {book.title}
                </Link>
                <p className="text-sm text-stone-600">{book.author}</p>
                <span className="mt-1 inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                  {book.format === "fisico"
                    ? `Físico (Stock: ${book.stock})`
                    : "E-Book (Descarga digital)"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                {book.format === "fisico" ? (
                  <div className="flex items-center rounded-lg border border-stone-200">
                    <button
                      onClick={() => {
                        setError(null);
                        updateQuantity(book._id, quantity - 1);
                      }}
                      className="px-2.5 py-1 text-sm font-bold hover:bg-stone-100"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">
                      {quantity}
                    </span>
                    <button
                      onClick={() => {
                        const res = updateQuantity(book._id, quantity + 1);
                        if (!res.ok && res.error) setError(res.error);
                        else setError(null);
                      }}
                      className="px-2.5 py-1 text-sm font-bold hover:bg-stone-100"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <span className="text-xs font-medium text-stone-500">
                    1 licencia
                  </span>
                )}

                <span className="w-20 text-right font-bold text-stone-900">
                  ${(book.price * quantity).toFixed(2)}
                </span>

                <button
                  onClick={() => removeFromCart(book._id)}
                  title="Eliminar"
                  className="rounded-lg p-2 text-stone-400 hover:bg-red-50 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-stone-900">
              Resumen del pedido
            </h2>
            <div className="mt-4 space-y-2 text-sm text-stone-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-stone-900">
                  ${subtotal.toFixed(2)} USD
                </span>
              </div>
              <div className="flex justify-between">
                <span>Entrega</span>
                <span>
                  {hasPhysicalItems
                    ? "Envío físico (dirección requerida)"
                    : "Descarga digital inmediata"}
                </span>
              </div>
            </div>
            <hr className="my-4 border-stone-200" />
            <div className="flex justify-between text-base font-extrabold text-stone-900">
              <span>Total</span>
              <span>${subtotal.toFixed(2)} USD</span>
            </div>

            <button
              onClick={() => router.push("/checkout")}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-800"
            >
              Continuar al pago
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
