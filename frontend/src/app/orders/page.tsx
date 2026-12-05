"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Package,
  Download,
  Wifi,
  WifiOff,
  CheckCircle2,
  Truck,
  Clock,
  Box,
} from "lucide-react";
import { apiFetch, downloadEbookFile } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";
import { Order, OrderStatus, User } from "@/types";

const STEPS: OrderStatus[] = [
  "Pendiente",
  "En preparación",
  "Enviado",
  "Entregado",
];

function StatusBadge({ status }: { status: OrderStatus }) {
  const styles: Record<OrderStatus, string> = {
    Pendiente: "bg-amber-100 text-amber-800",
    "En preparación": "bg-blue-100 text-blue-800",
    Enviado: "bg-purple-100 text-purple-800",
    Entregado: "bg-emerald-100 text-emerald-800",
  };
  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function OrdersPage() {
  const { user, loading: authLoading } = useAuth();
  const { socket, connected } = useSocket();
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<"Todos" | OrderStatus>(
    "Todos"
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!user) return;
    const endpoint = user.role === "admin" ? "/orders" : "/orders/my";
    apiFetch<{ orders: Order[] }>(endpoint)
      .then((data) => setOrders(data.orders))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdate = (payload: {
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

    const handleOrderCreated = (newOrder: Order) => {
      setOrders((prev) => {
        if (prev.some((o) => o._id === newOrder._id)) return prev;
        return [newOrder, ...prev];
      });
    };

    socket.on("order:statusUpdated", handleStatusUpdate);
    socket.on("order:created", handleOrderCreated);

    return () => {
      socket.off("order:statusUpdated", handleStatusUpdate);
      socket.off("order:created", handleOrderCreated);
    };
  }, [socket]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <div className="h-48 animate-pulse rounded-2xl bg-stone-200" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-stone-900">
          Inicia sesión para ver tus pedidos
        </h1>
        <Link
          href="/login"
          className="mt-4 inline-block rounded-xl bg-amber-700 px-6 py-2.5 text-sm font-semibold text-white"
        >
          Iniciar sesión
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            {isAdmin
              ? "Historial de Pedidos y Envíos (Admin)"
              : "Mis Pedidos y Envíos"}
          </h1>
          <p className="text-sm text-stone-600">
            {isAdmin
              ? "Visualiza todos los pedidos activos y completados de la tienda en tiempo real."
              : "Consulta el estado de tus compras en tiempo real y descarga tus e-books."}
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
            connected
              ? "bg-emerald-100 text-emerald-800"
              : "bg-stone-200 text-stone-600"
          }`}
        >
          {connected ? (
            <>
              <Wifi className="h-3.5 w-3.5" /> Tiempo real activo
            </>
          ) : (
            <>
              <WifiOff className="h-3.5 w-3.5" /> Reconectando...
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {orders.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-2">
          {(["Todos", ...STEPS] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-amber-700 text-white"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      )}

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-2xl bg-stone-200"
            />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <Package className="mx-auto h-12 w-12 text-stone-400" />
          <h2 className="mt-3 text-lg font-bold text-stone-800">
            Aún no has realizado pedidos
          </h2>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Explorar catálogo
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders
            .filter((o) => statusFilter === "Todos" || o.status === statusFilter)
            .map((order) => {
            const currentStepIdx = STEPS.indexOf(order.status);
            const customer =
              typeof order.user === "object" ? (order.user as User) : null;
            return (
              <div
                key={order._id}
                className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <span className="text-xs font-semibold uppercase text-stone-400">
                      Pedido
                    </span>
                    <h2 className="text-lg font-extrabold text-stone-900">
                      {order.orderNumber}
                    </h2>
                    <p className="text-xs text-stone-500">
                      {new Date(order.createdAt).toLocaleString("es-ES")}
                      {isAdmin && customer && (
                        <> · Cliente: <span className="font-semibold text-stone-700">{customer.name}</span> ({customer.email})</>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={order.status} />
                    <span className="text-lg font-extrabold text-stone-900">
                      ${order.totalAmount.toFixed(2)} USD
                    </span>
                  </div>
                </div>

                {/* Progress Bar for Physical Orders (solo cliente) */}
                {!isAdmin && order.hasPhysicalItems && (
                  <div className="my-5">
                    <div className="grid grid-cols-4 gap-2">
                      {STEPS.map((step, idx) => {
                        const active = idx <= currentStepIdx;
                        const Icon =
                          idx === 0
                            ? Clock
                            : idx === 1
                            ? Box
                            : idx === 2
                            ? Truck
                            : CheckCircle2;
                        return (
                          <div key={step} className="flex flex-col items-center">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                                active
                                  ? "bg-amber-700 text-white"
                                  : "bg-stone-100 text-stone-400"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <span
                              className={`mt-1.5 text-center text-[11px] font-semibold ${
                                active ? "text-stone-900" : "text-stone-400"
                              }`}
                            >
                              {step}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Items */}
                <ul className="mt-4 divide-y divide-stone-100">
                  {order.items.map((item, idx) => (
                    <li
                      key={`${order._id}-${idx}`}
                      className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-stone-900">
                          {item.title}
                        </p>
                        <p className="text-xs text-stone-500">
                          {item.author} ·{" "}
                          {item.format === "fisico" ? "Físico" : "E-Book"} ×{" "}
                          {item.quantity}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-stone-800">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                        {!isAdmin &&
                          item.format === "electronico" &&
                          order.paymentStatus === "paid" && (
                            <button
                              onClick={() =>
                                downloadEbookFile(
                                  order._id,
                                  item.book,
                                  item.title
                                ).catch((err) => setError(err.message))
                              }
                              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Descargar E-book
                            </button>
                          )}
                      </div>
                    </li>
                  ))}
                </ul>

                {order.hasPhysicalItems && order.shippingAddress && (
                  <div className="mt-3 rounded-xl bg-stone-50 p-3 text-xs text-stone-600">
                    <span className="font-semibold text-stone-800">
                      Envío a:{" "}
                    </span>
                    {order.shippingAddress.fullName} —{" "}
                    {order.shippingAddress.street},{" "}
                    {order.shippingAddress.city},{" "}
                    {order.shippingAddress.country} (
                    {order.shippingAddress.postalCode})
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
