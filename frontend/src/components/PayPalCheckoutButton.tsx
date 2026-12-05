"use client";

import React from "react";
import { PayPalButtons } from "@paypal/react-paypal-js";
import { apiFetch } from "@/lib/api";
import { CartItem, Order, ShippingAddress } from "@/types";

interface PayPalCheckoutButtonProps {
  items: CartItem[];
  shippingAddress?: ShippingAddress;
  disabled?: boolean;
  onSuccess: (order: Order) => void;
  onError: (message: string) => void;
}

export function PayPalCheckoutButton({
  items,
  shippingAddress,
  disabled,
  onSuccess,
  onError,
}: PayPalCheckoutButtonProps) {
  const payloadItems = items.map((i) => ({
    bookId: i.book._id,
    quantity: i.quantity,
  }));

  return (
    <div className={disabled ? "pointer-events-none opacity-50" : ""}>
      <PayPalButtons
        style={{ layout: "vertical", shape: "rect", label: "pay" }}
        disabled={disabled}
        forceReRender={[items, shippingAddress, disabled]}
        createOrder={async () => {
          try {
            const data = await apiFetch<{ paypalOrderId: string }>(
              "/payments/create-order",
              {
                method: "POST",
                body: JSON.stringify({
                  items: payloadItems,
                  shippingAddress,
                }),
              }
            );
            return data.paypalOrderId;
          } catch (err) {
            const msg =
              err instanceof Error
                ? err.message
                : "No se pudo iniciar el pago con PayPal";
            onError(msg);
            throw err;
          }
        }}
        onApprove={async (data) => {
          try {
            const res = await apiFetch<{ order: Order }>(
              "/payments/capture-order",
              {
                method: "POST",
                body: JSON.stringify({
                  paypalOrderId: data.orderID,
                  items: payloadItems,
                  shippingAddress,
                }),
              }
            );
            onSuccess(res.order);
          } catch (err) {
            const msg =
              err instanceof Error
                ? err.message
                : "Error al confirmar el pago en PayPal";
            onError(msg);
          }
        }}
        onError={() => {
          onError("Ocurrió un error con la ventana de PayPal Sandbox.");
        }}
      />
    </div>
  );
}
