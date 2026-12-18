import "dotenv/config";

const required = [
  "MONGODB_URI",
  "PAYPAL_MODE",
  "PAYPAL_CLIENT_ID",
  "PAYPAL_CLIENT_SECRET",
  "CLIENT_ORIGIN",
  "ADMIN_NAME",
  "ADMIN_EMAIL",
  "ADMIN_PASSWORD",
];
export function loadEnv() {
  const missing = required.filter(
    (key) =>
      !process.env[key] || /^(your-|replace-|changeme)/i.test(process.env[key]),
  );
  if (missing.length)
    throw new Error(
      `Missing or placeholder environment values: ${missing.join(", ")}. Copy server/.env.example to server/.env and configure it.`,
    );
  if (!["sandbox", "live"].includes(process.env.PAYPAL_MODE))
    throw new Error("PAYPAL_MODE must be sandbox or live.");
  if ((process.env.NODE_ENV === "production" || process.env.PAYPAL_MODE === "live") && process.env.ADMIN_PASSWORD === "admin123")
    throw new Error("Change the example ADMIN_PASSWORD before production or live PayPal use.");
  return {
    ...process.env,
    PORT: Number(process.env.PORT || 5000),
    PAYPAL_MODE: process.env.PAYPAL_MODE,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL.toLowerCase(),
  };
}
