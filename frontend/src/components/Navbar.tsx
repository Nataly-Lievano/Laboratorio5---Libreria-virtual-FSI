"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ShoppingCart,
  User,
  LogOut,
  LayoutDashboard,
  Package,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export function Navbar() {
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    router.push("/");
  };

  const navLinkClass = (href: string) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      pathname === href
        ? "bg-amber-100 text-amber-900"
        : "text-stone-700 hover:bg-stone-100"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-bold tracking-tight text-stone-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-700 text-white shadow-sm">
            <BookOpen className="h-5 w-5" />
          </span>
          <span>LibroYa</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-2 md:flex">
          <Link href="/" className={navLinkClass("/")}>
            Catálogo
          </Link>
          {user && (
            <Link href="/orders" className={navLinkClass("/orders")}>
              <span className="flex items-center gap-1.5">
                <Package className="h-4 w-4" />
                Mis Pedidos
              </span>
            </Link>
          )}
          {user?.role === "admin" && (
            <Link href="/admin" className={navLinkClass("/admin")}>
              <span className="flex items-center gap-1.5">
                <LayoutDashboard className="h-4 w-4" />
                Dashboard Admin
              </span>
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/cart"
            className="relative flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-sm font-medium text-stone-800 transition hover:bg-stone-100"
          >
            <ShoppingCart className="h-4 w-4 text-amber-700" />
            <span>Carrito</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-700 px-1.5 text-xs font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2 pl-2">
              <div className="flex items-center gap-2 rounded-xl bg-stone-100 px-3 py-1.5 text-sm">
                <User className="h-4 w-4 text-stone-600" />
                <span className="font-medium text-stone-800">{user.name}</span>
                <span className="rounded-md bg-amber-200/70 px-1.5 py-0.5 text-[11px] font-semibold uppercase text-amber-900">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                title="Cerrar sesión"
                className="rounded-xl p-2 text-stone-500 transition hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Iniciar sesión
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-amber-700 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-amber-800"
              >
                Registrarse
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/cart"
            className="relative rounded-lg p-2 text-stone-700 hover:bg-stone-100"
          >
            <ShoppingCart className="h-5 w-5" />
            {totalItems > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-700 px-1 text-[11px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="rounded-lg p-2 text-stone-700 hover:bg-stone-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className={navLinkClass("/")}
            >
              Catálogo
            </Link>
            {user && (
              <Link
                href="/orders"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass("/orders")}
              >
                Mis Pedidos
              </Link>
            )}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={navLinkClass("/admin")}
              >
                Dashboard Admin
              </Link>
            )}
            <hr className="my-1 border-stone-200" />
            {user ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Cerrar sesión ({user.name})
              </button>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={navLinkClass("/login")}
                >
                  Iniciar sesión
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-amber-700 px-3 py-2 text-center text-sm font-medium text-white"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
