"use client";

import React, { useState } from "react";
import { GripVertical, MapPin, User as UserIcon } from "lucide-react";
import { Order, OrderStatus, User } from "@/types";

const COLUMNS: { status: OrderStatus; color: string; bg: string }[] = [
  { status: "Pendiente", color: "border-amber-400", bg: "bg-amber-50/70" },
  { status: "En preparación", color: "border-blue-400", bg: "bg-blue-50/70" },
  { status: "Enviado", color: "border-purple-400", bg: "bg-purple-50/70" },
  { status: "Entregado", color: "border-emerald-400", bg: "bg-emerald-50/70" },
];

interface KanbanBoardProps {
  orders: Order[];
  onStatusChange: (orderId: string, newStatus: OrderStatus) => Promise<void>;
}

export function KanbanBoard({ orders, onStatusChange }: KanbanBoardProps) {
  const [draggedOrderId, setDraggedOrderId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<OrderStatus | null>(
    null
  );
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const handleDrop = async (targetStatus: OrderStatus) => {
    setDragOverColumn(null);
    if (!draggedOrderId) return;
    const order = orders.find((o) => o._id === draggedOrderId);
    setDraggedOrderId(null);
    if (!order || order.status === targetStatus) return;

    setUpdatingId(order._id);
    try {
      await onStatusChange(order._id, targetStatus);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {COLUMNS.map((col) => {
        const columnOrders = orders.filter((o) => o.status === col.status);
        const isOver = dragOverColumn === col.status;

        return (
          <div
            key={col.status}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverColumn(col.status);
            }}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={() => handleDrop(col.status)}
            className={`flex min-h-[420px] flex-col rounded-2xl border-t-4 ${col.color} ${col.bg} p-3 transition ${
              isOver ? "ring-2 ring-amber-600" : ""
            }`}
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <h3 className="text-sm font-extrabold text-stone-900">
                {col.status}
              </h3>
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-stone-700 shadow-sm">
                {columnOrders.length}
              </span>
            </div>

            <div className="flex flex-1 flex-col gap-3">
              {columnOrders.map((order) => {
                const customer =
                  typeof order.user === "object" ? (order.user as User) : null;
                const isBusy = updatingId === order._id;

                return (
                  <div
                    key={order._id}
                    draggable={!isBusy}
                    onDragStart={() => setDraggedOrderId(order._id)}
                    onDragEnd={() => {
                      setDraggedOrderId(null);
                      setDragOverColumn(null);
                    }}
                    className={`cursor-grab rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm transition hover:shadow active:cursor-grabbing ${
                      isBusy ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-extrabold text-amber-800">
                          {order.orderNumber}
                        </span>
                        <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-stone-700">
                          <UserIcon className="h-3.5 w-3.5 text-stone-400" />
                          {customer?.name || "Cliente"}
                        </p>
                      </div>
                      <GripVertical className="h-4 w-4 shrink-0 text-stone-400" />
                    </div>

                    <ul className="mt-2.5 space-y-1 border-t border-stone-100 pt-2 text-xs text-stone-600">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span className="line-clamp-1">
                            {item.quantity}× {item.title}
                          </span>
                          <span className="shrink-0 font-semibold">
                            {item.format === "fisico" ? "Físico" : "E-Book"}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.hasPhysicalItems && order.shippingAddress && (
                      <p className="mt-2 flex items-start gap-1 text-[11px] text-stone-500">
                        <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                        <span className="line-clamp-1">
                          {order.shippingAddress.city},{" "}
                          {order.shippingAddress.country}
                        </span>
                      </p>
                    )}

                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
                      <span className="text-sm font-extrabold text-stone-900">
                        ${order.totalAmount.toFixed(2)}
                      </span>
                      <select
                        value={order.status}
                        disabled={isBusy}
                        onChange={(e) =>
                          onStatusChange(
                            order._id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="rounded-lg border border-stone-200 bg-stone-50 px-2 py-1 text-xs font-medium text-stone-700 outline-none focus:border-amber-600"
                      >
                        {COLUMNS.map((c) => (
                          <option key={c.status} value={c.status}>
                            {c.status}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                );
              })}

              {columnOrders.length === 0 && (
                <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-stone-300/80 p-4 text-center text-xs text-stone-400">
                  Arrastra pedidos aquí
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
