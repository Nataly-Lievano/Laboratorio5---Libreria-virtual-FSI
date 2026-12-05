"use client";

import React from "react";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { SocketProvider } from "@/context/SocketContext";

const paypalClientId =
  process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || "sb";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <PayPalScriptProvider
      options={{
        clientId: paypalClientId,
        currency: "USD",
        intent: "capture",
      }}
    >
      <AuthProvider>
        <SocketProvider>
          <CartProvider>{children}</CartProvider>
        </SocketProvider>
      </AuthProvider>
    </PayPalScriptProvider>
  );
}
