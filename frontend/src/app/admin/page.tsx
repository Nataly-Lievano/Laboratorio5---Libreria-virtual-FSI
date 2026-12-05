"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Kanban, BookCopy, ShieldAlert, Wifi } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";
import { Book, Order, OrderStatus } from "@/types";
import { KanbanBoard } from "@/components/admin/KanbanBoard";
import { CatalogManager } from "@/components/admin/CatalogManager";

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { socket, connected } = useSocket();
  const [tab, setTab] = useState<"kanban" | "catalog">("kanban");
  const [orders, setOrders] = useState<Order[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [ordersRes, booksRes] = await Promise.all([
        apiFetch<{ orders: Order[] }>("/orders"),
        apiFetch<{ books: Book[] }>("/books/admin/all"),
      ]);
      setOrders(ordersRes.orders);
      setBooks(booksRes.books);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error cargando datos de admin"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === "admin") {
      loadData();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading, loadData]);

  useEffect(() => {
    if (!socket || user?.role !== "admin") return;

    const handleCreated = (newOrder: Order) => {
      setOrders((prev) => {
        if (prev.some((o) => o._id === newOrder._id)) return prev;
        return [newOrder, ...prev];
      });
    };

    const handleUpdated = (payload: {
      orderId: string;
      status: OrderStatus;
      updatedAt: string;
    }) => {
      setOrders((prev) =>
        prev.map((o) =>
          o._id === payload.orderId
            ? { ...o, status: payload.status, updatedAt: payload.updatedAt }
            : o
        )
      );
    };

    socket.on("order:created", handleCreated);
    socket.on("order:statusUpdated", handleUpdated);
    return () => {
      socket.off("order:created", handleCreated);
      socket.off("order:statusUpdated", handleUpdated);
    };
  }, [socket, user]);

  const handleStatusChange = async (
    orderId: string,
    newStatus: OrderStatus
  ) => {
    const res = await apiFetch<{ order: Order }>(`/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: newStatus }),
    });
    setOrders((prev) =>
      prev.map((o) => (o._id === orderId ? res.order : o))
    );
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="h-72 animate-pulse rounded-3xl bg-stone-200" />
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <ShieldAlert className="mx-auto h-12 w-12 text-red-600" />
        <h1 className="mt-4 text-2xl font-bold text-stone-900">
          Acceso restringido
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          Esta sección es exclusiva para administradores de LibroYa.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Dashboard de Administración
          </h1>
          <p className="text-sm text-stone-600">
            Gestiona pedidos en tiempo real y controla el catálogo e inventario.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              connected
                ? "bg-emerald-100 text-emerald-800"
                : "bg-stone-200 text-stone-600"
            }`}
          >
            <Wifi className="h-3.5 w-3.5" />
            {connected ? "Socket conectado" : "Desconectado"}
          </span>

          <div className="inline-flex rounded-xl border border-stone-200 bg-white p-1 shadow-sm">
            <button
              onClick={() => setTab("kanban")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === "kanban"
                  ? "bg-amber-700 text-white"
                  : "text-stone-700 hover:bg-stone-100"
              }`}
            >
              <Kanban className="h-4 w-4" />
              Kanban Pedidos
            </button>
            <button
              onClick={() => setTab("catalog")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === "catalog"
                  ? "bg-amber-700 text-white"
                  : "text-stone-700 hover:bg-stone-100"
              }`}
            >
              <BookCopy className="h-4 w-4" />
              Catálogo y Stock
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {tab === "kanban" ? (
        <KanbanBoard orders={orders} onStatusChange={handleStatusChange} />
      ) : (
        <CatalogManager books={books} onRefresh={loadData} />
      )}
    </div>
  );
}
