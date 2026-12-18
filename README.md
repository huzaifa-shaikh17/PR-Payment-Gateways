# FORMA — Men’s Shoes Store

A full stack footwear shop with PayPal sandbox checkout, MongoDB backed customer accounts, and an admin dashboard. Sign-in uses server-side sessions stored in MongoDB. Create accounts through the register page and add shoes through the admin inventory API.

## Contents

- [Features and project layout](#features-and-project-layout)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Environment configuration](#environment-configuration)
- [MongoDB setup](#mongodb-setup)
- [PayPal setup](#paypal-sandbox-setup)
- [Payment walkthrough](#sandbox-payment-walkthrough)
- [Webhooks](#webhooks-with-ngrok)
- [Switch to live](#switch-to-live)
- [API reference](#api-reference)
- [Troubleshooting and security](#troubleshooting-and-security)

## Features and project layout

| Feature | Files |
| --- | --- |
| Catalog, search, filters, sort, pagination | `server/src/app.js`, `client/src/App.jsx` |
| Shoes, variant stock, cart and orders | `server/src/models/index.js`, `client/src/context/` |
| Registration, sign-in, MongoDB sessions | `server/src/app.js`, `server/src/middleware/auth.js`, `client/src/context/AuthContext.jsx` |
| PayPal Orders v2, capture and webhooks | `server/src/config/paypal.js`, `server/src/app.js` |
| Admin reporting and inventory endpoints | `/api/admin/*` in `server/src/app.js` |

```text
├── package.json
├── README.md
├── CASE_STUDY_MAPPING.md
├── server/ (.env.example, src/{app.js,server.js,config/,middleware/,models/})
└── client/ (.env.example, vite.config.js, src/{main.jsx,App.jsx,api/,context/,style.css})
```

## Prerequisites

- Node.js 18+ and npm
- MongoDB locally or an Atlas database
- PayPal Developer account and sandbox REST app

## Quick start

1. Copy `server/.env.example` to `server/.env` and configure MongoDB and PayPal sandbox credentials.
2. Start MongoDB or create an Atlas database and allowlist your development IP.
3. From the project root, run `npm run install:all`.
4. Run `npm run dev` and open `http://localhost:5173`.
5. Register a customer account. To register an admin account, add its email to `ADMIN_EMAILS` in `server/.env`, restart the API, then register with that address.

The product collection starts empty. Create shoes using the admin `POST /api/admin/shoes` endpoint after signing in with an email listed in `ADMIN_EMAILS`.

## Environment configuration

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Local MongoDB or Atlas connection string; also stores sessions |
| `PAYPAL_MODE` | `sandbox` or `live`, selects PayPal API host |
| `PAYPAL_CLIENT_ID` | Public PayPal SDK ID served by `/api/config` |
| `PAYPAL_CLIENT_SECRET` | Backend-only PayPal credential |
| `PAYPAL_WEBHOOK_ID` | PayPal webhook ID; empty only skips signature checks in development |
| `PAYPAL_RECEIVING_ACCOUNT` | Reference email displayed by the health endpoint |
| `ADMIN_EMAILS` | Optional comma-separated emails granted admin role at registration |
| `CLIENT_ORIGIN` | Frontend origin, normally `http://localhost:5173` |
| `PORT` | API port; defaults to `5000` |
| `NODE_ENV` | `development` or `production` |

Do not commit `.env` or expose `PAYPAL_CLIENT_SECRET` in frontend code.

## MongoDB setup

For local development, start MongoDB Community; the example URI targets `mongodb://127.0.0.1:27017/mens-shoes-store`. With Atlas, create a database user, allowlist your IP, and set the driver URI in `MONGODB_URI`. MongoDB stores accounts, shoes, carts, orders, webhook idempotency records, and login sessions.

## PayPal sandbox setup

1. Open PayPal Developer **Apps & Credentials**, choose **Sandbox**, and create a REST app.
2. Copy its Client ID and Secret into `server/.env`.
3. Create/use a personal sandbox account as the buyer and the REST app’s business sandbox account as the merchant.
4. Set `PAYPAL_RECEIVING_ACCOUNT` to the business account email for reference. The receiving account is determined by the PayPal app credentials.
5. Keep `PAYPAL_MODE=sandbox`. The navbar shows the current mode and the frontend loads the public ID from `/api/config`.

## Run and demonstrate a payment

```sh
npm run install:all
npm run dev
```

Vite runs at port `5173` and proxies `/api` to Express on port `5000`. Register, select an available shoe variant, fill out shipping, and approve the PayPal popup with the personal sandbox buyer account. The API calculates the total, captures and verifies status/currency/amount, then decrements stock. The invoice and order history show the PayPal IDs and fulfillment status.

To test cancellation, close the PayPal popup before approval. For a failure, use a sandbox buyer/account that PayPal declines or temporarily use mismatched test credentials, then restore the correct values. Repeating checkout with the same session reuses its idempotency key; repeated capture after success is a no-op. For refunds, mark a paid order shipped/delivered in the admin UI, submit a return request within seven days, then execute it from the admin Refunds tab.

## Webhooks with ngrok

Run `ngrok http 5000`, then register `https://YOUR-NGROK-HOST/api/payments/webhook` in PayPal Developer. Subscribe to `CHECKOUT.ORDER.APPROVED`, `PAYMENT.CAPTURE.COMPLETED`, `PAYMENT.CAPTURE.DENIED`, and `PAYMENT.CAPTURE.REFUNDED`, and set the resulting webhook ID as `PAYPAL_WEBHOOK_ID`. Production requires a webhook ID and verifies PayPal signatures; development logs a warning when verification is skipped.

## Switch to live

Use live PayPal app credentials and a live webhook ID, set `PAYPAL_MODE=live`, use HTTPS, update `CLIENT_ORIGIN`, and restart. The backend selects PayPal’s live API host from this setting.

## API reference

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health`, `/api/config` | Public | Health and public PayPal config |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Public/session | Account creation, sign-in, sign-out |
| GET | `/api/auth/me` | Session | Current account |
| GET | `/api/shoes`, `/api/shoes/:id` | Public | Browse catalogue |
| GET/POST/PUT/DELETE | `/api/cart` | Session | Persistent cart |
| POST | `/api/payments/create-order`, `/capture-order`, `/cancel-order`, `/refund` | Session | Payment, cancel, return request |
| POST | `/api/payments/webhook` | PayPal signature | PayPal events |
| GET | `/api/orders`, `/api/orders/:id` | Session | Order history and invoice |
| GET | `/api/admin/stats`, `/payments`, `/refunds`, `/failed-payments`, `/shoes` | Admin | Dashboard data |
| POST/PUT/DELETE | `/api/admin/shoes` and `/api/admin/shoes/:id` | Admin | Inventory management |
| PUT | `/api/admin/orders/:id/status` | Admin | Fulfillment and tracking |
| POST | `/api/admin/orders/:id/cancel`, `/refund` | Admin | Cancel or refund |
| GET | `/api/admin/reports/payments.csv`, `/refunds.csv` | Admin | CSV exports |

Authenticated requests use the HTTP-only `forma.sid` cookie. Errors return `{ "error": { "message": "..." } }`.

## Troubleshooting and security

| Issue | Check |
| --- | --- |
| API startup fails | Ensure required `.env` values are present and secrets are not example placeholders. |
| MongoDB connection fails | Check service, URI, Atlas IP allowlist, and credentials. |
| PayPal buttons are missing | Check `/api/config`, sandbox Client ID, and browser console. |
| PayPal login fails | Use a personal sandbox buyer, not a live PayPal account. |
| Session is lost | Keep frontend/API same-site in development, allow credentials in CORS, and check MongoDB connectivity. |
| Admin access is denied | Add the exact account email to `ADMIN_EMAILS` before registering it. |
| Webhook signature fails | Match the webhook ID and PayPal environment; check the tunnel URL. |

Passwords are hashed, random session identifiers are stored as hashes in MongoDB and sent in HTTP-only cookies, admin routes check roles, prices are calculated on the server, and capture is verified before confirming orders. Use HTTPS in production and do not expose the PayPal secret.

