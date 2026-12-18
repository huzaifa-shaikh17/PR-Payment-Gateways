# Case Study Mapping

This map connects the requested store capabilities to the implementation in this repository.

| Requirement | Implementation |
| --- | --- |
| Storefront and product listing | `client/src/App.jsx` (`Home`, `Shop`, `ProductCard`) |
| Product detail, images, color and size selection | `client/src/App.jsx` (`Product`), `GET /api/shoes/:id` |
| Search, category, brand, size, color, price and sort filters | `client/src/App.jsx` (`Shop`), `GET /api/shoes` in `server/src/app.js` |
| Server pagination | `GET /api/shoes` returns `items`, `total`, `page` and `pages`; `Shop` renders API page state |
| Customer accounts and sessions | `client/src/context/AuthContext.jsx`, `server/src/middleware/auth.js`, `/api/auth/*` |
| Persistent cart and checkout | `client/src/context/CartContext.jsx`, `Cart`, `Checkout`, `/api/cart` and `/api/payments/*` |
| PayPal payment creation, capture and cancellation | `server/src/config/paypal.js`, `server/src/app.js` payment routes |
| PayPal webhook validation and event idempotency | `POST /api/payments/webhook`, `WebhookEvent` in `server/src/models/index.js` |
| Customer order history, invoice and return request | `Orders`, `Invoice`, `POST /api/payments/refund`, `/api/orders/*` |
| Admin overview and order operations | `Admin` in `client/src/App.jsx`, `/api/admin/stats`, `/api/admin/payments`, `/api/admin/orders/*` |
| Admin refunds and failed payments | Admin Refunds and Failed payments tabs, `/api/admin/refunds`, `/api/admin/failed-payments`, `/api/admin/orders/:id/refund` |
| Admin inventory creation and variant stock editing | Admin Inventory tab, `/api/admin/shoes`, Shoe variants in `server/src/models/index.js` |
| Admin reports | Admin Reports tab, `/api/admin/reports/payments.csv` and `/api/admin/reports/refunds.csv` |

## Repository layout

```text
.
├── package.json
├── README.md
├── CASE_STUDY_MAPPING.md
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/
│       ├── middleware/
│       ├── models/
│       └── utils/
└── client/
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── api/
        ├── context/
        └── style.css
```

The server creates the configured administrator from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` at startup. Configure those values in `server/.env` before launching the app. Product listings begin empty and can be populated from the Admin Inventory tab.

