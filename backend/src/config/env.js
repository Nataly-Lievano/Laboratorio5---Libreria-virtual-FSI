const dotenv = require("dotenv");

dotenv.config();

const parseOrigins = (value) => {
  if (!value) return ["http://localhost:3000"];
  return value
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
};

module.exports = {
  port: Number(process.env.PORT) || 4001,
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "libroya_dev_secret_change_me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  frontendUrls: parseOrigins(process.env.FRONTEND_URL),
  paypal: {
    clientId: process.env.PAYPAL_CLIENT_ID || "",
    clientSecret: process.env.PAYPAL_CLIENT_SECRET || "",
    apiBase: process.env.PAYPAL_API_BASE || "https://api-m.sandbox.paypal.com",
  },
};
