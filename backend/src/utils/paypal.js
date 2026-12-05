const env = require("../config/env");

async function getAccessToken() {
  const { clientId, clientSecret, apiBase } = env.paypal;
  if (!clientId || !clientSecret) {
    throw new Error(
      "Credenciales de PayPal Sandbox (PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET) no configuradas en .env"
    );
  }

  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch(`${apiBase}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Error autenticando con PayPal Sandbox: ${text}`);
  }

  const data = await response.json();
  return data.access_token;
}

async function createPayPalOrder(totalAmount, orderReference) {
  const accessToken = await getAccessToken();
  const response = await fetch(`${env.paypal.apiBase}/v2/checkout/orders`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      intent: "CAPTURE",
      purchase_units: [
        {
          reference_id: orderReference,
          description: `Compra en LibroYa - ${orderReference}`,
          amount: {
            currency_code: "USD",
            value: totalAmount.toFixed(2),
          },
        },
      ],
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Error al crear orden en PayPal Sandbox");
  }
  return data;
}

async function capturePayPalOrder(paypalOrderId) {
  const accessToken = await getAccessToken();
  const response = await fetch(
    `${env.paypal.apiBase}/v2/checkout/orders/${paypalOrderId}/capture`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || "Error al capturar pago en PayPal Sandbox");
  }
  return data;
}

module.exports = {
  createPayPalOrder,
  capturePayPalOrder,
};
