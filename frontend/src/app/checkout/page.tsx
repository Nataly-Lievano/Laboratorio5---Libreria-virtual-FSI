"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MapPin, Tablet, ShieldCheck, Lock } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { ShippingAddress } from "@/types";
import { PayPalCheckoutButton } from "@/components/PayPalCheckoutButton";

const initialAddress: ShippingAddress = {
  fullName: "",
  street: "",
  city: "",
  state: "",
  postalCode: "",
  country: "Colombia",
  phone: "",
};

export default function CheckoutPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, subtotal, hasPhysicalItems, clearCart } = useCart();
  const router = useRouter();

  const [address, setAddress] = useState<ShippingAddress>(initialAddress);
  const [error, setError] = useState<string | null>(null);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-64 animate-pulse rounded-2xl bg-stone-200" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <Lock className="mx-auto h-12 w-12 text-amber-700" />
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Inicia sesión para completar tu compra
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Necesitas una cuenta de LibroYa para asociar tu pedido, envío y
          descargas digitales.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/login"
            className="rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"
          >
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-stone-300 bg-white px-6 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-50"
          >
            Crear cuenta
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-stone-900">
          No tienes libros en el carrito
        </h1>
        <Link
          href="/"
          className="mt-4 inline-block rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Explorar catálogo
        </Link>
      </div>
    );
  }

  const isAddressValid =
    !hasPhysicalItems ||
    Boolean(
      address.fullName.trim() &&
        address.street.trim() &&
        address.city.trim() &&
        address.postalCode.trim() &&
        address.country.trim()
    );

  const handleField = (field: keyof ShippingAddress, value: string) => {
    setAddress((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-2xl font-extrabold text-stone-900">
        Finalizar Compra
      </h1>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {hasPhysicalItems ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2 text-lg font-bold text-stone-900">
                <MapPin className="h-5 w-5 text-amber-700" />
                Dirección de entrega (libros físicos)
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Nombre completo *
                  </label>
                  <input
                    type="text"
                    value={address.fullName}
                    onChange={(e) => handleField("fullName", e.target.value)}
                    placeholder="Ej. Laura Gómez"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Dirección / Calle y número *
                  </label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={(e) => handleField("street", e.target.value)}
                    placeholder="Calle 10 # 45-20, Apto 301"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Ciudad *
                  </label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) => handleField("city", e.target.value)}
                    placeholder="Medellín"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Departamento / Estado
                  </label>
                  <input
                    type="text"
                    value={address.state}
                    onChange={(e) => handleField("state", e.target.value)}
                    placeholder="Antioquia"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Código Postal *
                  </label>
                  <input
                    type="text"
                    value={address.postalCode}
                    onChange={(e) => handleField("postalCode", e.target.value)}
                    placeholder="050021"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    País *
                  </label>
                  <input
                    type="text"
                    value={address.country}
                    onChange={(e) => handleField("country", e.target.value)}
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-stone-700">
                    Teléfono de contacto
                  </label>
                  <input
                    type="tel"
                    value={address.phone}
                    onChange={(e) => handleField("phone", e.target.value)}
                    placeholder="+57 300 000 0000"
                    className="w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm outline-none focus:border-amber-600"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
              <Tablet className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <h2 className="font-bold">Entrega 100% Digital</h2>
                <p className="mt-1 text-sm text-emerald-800">
                  Tu pedido contiene únicamente libros electrónicos. No
                  necesitas dirección física: podrás descargarlos inmediatamente
                  después de confirmar el pago.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary & PayPal */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-stone-900">
              Resumen de Compra
            </h2>
            <ul className="mt-4 divide-y divide-stone-100 text-sm">
              {items.map(({ book, quantity }) => (
                <li key={book._id} className="flex justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-stone-900">{book.title}</p>
                    <p className="text-xs text-stone-500">
                      {book.format === "fisico" ? "Físico" : "E-Book"} ×{" "}
                      {quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-stone-800">
                    ${(book.price * quantity).toFixed(2)}
                  </span>
                </li>
              ))}
            </ul>

            <hr className="my-4 border-stone-200" />
            <div className="mb-6 flex justify-between text-lg font-extrabold text-stone-900">
              <span>Total a pagar</span>
              <span>${subtotal.toFixed(2)} USD</span>
            </div>

            {!isAddressValid && (
              <p className="mb-3 text-xs font-medium text-amber-700">
                Completa los campos obligatorios (*) de la dirección para
                habilitar PayPal.
              </p>
            )}

            <PayPalCheckoutButton
              items={items}
              shippingAddress={hasPhysicalItems ? address : undefined}
              disabled={!isAddressValid}
              onSuccess={() => {
                clearCart();
                router.push("/orders?paid=1");
              }}
              onError={(msg) => setError(msg)}
            />

            <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Pago validado en servidor vía PayPal Sandbox
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
