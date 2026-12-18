import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import {
  User,
  Shoe,
  Cart,
  Order,
  WebhookEvent,
  Session,
} from "./models/index.js";
import {
  auth,
  admin,
  hashSessionToken,
  sessionCookieName,
  clearSessionCookie,
} from "./middleware/auth.js";
import { asyncHandler, HttpError } from "./utils/errors.js";
import { paypalRequest } from "./config/paypal.js";

const addressSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(5),
  address: z.string().min(3),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(3),
  country: z.string().min(2),
});
const amount = (n) => Number(n.toFixed(2));
const setOrderAmount = (items) => {
  const subtotal = amount(items.reduce((n, i) => n + i.price * i.qty, 0));
  const shipping = subtotal >= 100 ? 0 : 9.95;
  const tax = amount(subtotal * 0.08);
  return {
    subtotal,
    shipping,
    tax,
    total: amount(subtotal + shipping + tax),
    currency: "USD",
  };
};
const ownedOrder = async (req, id) => {
  const order = await Order.findOne({ _id: id, user: req.user.id });
  if (!order) throw new HttpError(404, "Order not found.");
  return order;
};
const createLoginSession = async (req, res, user) => {
  const old = req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${sessionCookieName}=`))
    ?.slice(sessionCookieName.length + 1);
  if (old)
    await Session.deleteOne({
      tokenHash: hashSessionToken(decodeURIComponent(old)),
    });
  const token = randomBytes(32).toString("hex"),
    expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await Session.create({
    tokenHash: hashSessionToken(token),
    user: user.id,
    expiresAt,
  });
  res.cookie(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: req.app.locals.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};
const restoreStock = async (order) => {
  if (order.stockRestored) return;
  for (const item of order.items)
    await Shoe.updateOne(
      {
        _id: item.shoe,
        "variants.size": item.size,
        "variants.color": item.color,
      },
      { $inc: { "variants.$.stock": item.qty } },
    );
  order.stockRestored = true;
};
const router = express.Router();
router.get("/health", (_req, res) =>
  res.json({
    status: "ok",
    paypalMode: process.env.PAYPAL_MODE,
    paypalAccount: process.env.PAYPAL_RECEIVING_ACCOUNT || null,
  }),
);
router.get("/config", (_req, res) =>
  res.json({
    clientId: process.env.PAYPAL_CLIENT_ID,
    mode: process.env.PAYPAL_MODE,
  }),
);
router.post(
  "/auth/register",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      password: z.string().min(8),
    });
    const data = schema.parse(req.body);
    const email = data.email.toLowerCase();
    if (await User.exists({ email }))
      throw new HttpError(409, "An account with this email already exists.");
    const user = await User.create({
      name: data.name,
      email,
      passwordHash: await bcrypt.hash(data.password, 12),
      role: "customer",
    });
    await createLoginSession(req, res, user);
    res
      .status(201)
      .json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
  }),
);
router.post(
  "/auth/login",
  asyncHandler(async (req, res) => {
    const { email, password } = z
      .object({ email: z.string().email(), password: z.string().min(1) })
      .parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      throw new HttpError(401, "Email or password is incorrect.");
    await createLoginSession(req, res, user);
    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  }),
);
router.post(
  "/auth/logout",
  auth,
  asyncHandler(async (req, res) => {
    await req.authSession.deleteOne();
    clearSessionCookie(res);
    res.json({ ok: true });
  }),
);
router.get("/auth/me", auth, (req, res) => res.json({ user: req.user }));
router.get(
  "/shoes",
  asyncHandler(async (req, res) => {
    const {
      search,
      brand,
      category,
      size,
      color,
      minPrice,
      maxPrice,
      sort = "newest",
      page = 1,
      limit = 12,
    } = req.query;
    const query = {};
    if (brand) query.brand = brand;
    if (category) query.category = category;
    if (color)
      query.colors = {
        $in: [
          new RegExp(
            `^${String(color).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
            "i",
          ),
        ],
      };
    if (size)
      query.variants = {
        $elemMatch: {
          size: String(size),
          stock: { $gt: 0 },
          ...(color ? { color: String(color) } : {}),
        },
      };
    if (search)
      query.$or = [
        {
          name: new RegExp(
            String(search).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            "i",
          ),
        },
        { brand: new RegExp(String(search), "i") },
        { category: new RegExp(String(search), "i") },
      ];
    if (minPrice || maxPrice)
      query.price = {
        ...(minPrice ? { $gte: Number(minPrice) } : {}),
        ...(maxPrice ? { $lte: Number(maxPrice) } : {}),
      };
    const p = Math.max(1, Number(page)),
      n = Math.min(48, Math.max(1, Number(limit)));
    const [items, total, brands, categories, colors] = await Promise.all([
      Shoe.find(query)
        .sort(
          sort === "price-asc"
            ? { price: 1 }
            : sort === "price-desc"
              ? { price: -1 }
              : { createdAt: -1 },
        )
        .skip((p - 1) * n)
        .limit(n),
      Shoe.countDocuments(query),
      Shoe.distinct("brand"),
      Shoe.distinct("category"),
      Shoe.distinct("colors"),
    ]);
    res.json({
      items,
      total,
      page: p,
      pages: Math.ceil(total / n),
      filters: { brands, categories, colors },
    });
  }),
);
router.get(
  "/shoes/:id",
  asyncHandler(async (req, res) => {
    const shoe = await Shoe.findById(req.params.id);
    if (!shoe) throw new HttpError(404, "Shoe not found.");
    res.json(shoe);
  }),
);
router.get(
  "/cart",
  auth,
  asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.shoe",
    );
    res.json(cart || { items: [] });
  }),
);
router.post(
  "/cart",
  auth,
  asyncHandler(async (req, res) => {
    const {
      shoe,
      size,
      color,
      qty = 1,
    } = z
      .object({
        shoe: z.string(),
        size: z.string(),
        color: z.string(),
        qty: z.number().int().min(1).max(10).optional(),
      })
      .parse(req.body);
    if (
      !(await Shoe.exists({
        _id: shoe,
        "variants.size": size,
        "variants.color": color,
        "variants.stock": { $gte: qty },
      }))
    )
      throw new HttpError(
        409,
        "That size and color are currently unavailable.",
      );
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });
    const item = cart.items.find(
      (i) => String(i.shoe) === shoe && i.size === size && i.color === color,
    );
    if (item) item.qty = Math.min(10, item.qty + qty);
    else cart.items.push({ shoe, size, color, qty });
    await cart.save();
    res.status(201).json(await cart.populate("items.shoe"));
  }),
);
router.put(
  "/cart",
  auth,
  asyncHandler(async (req, res) => {
    const { shoe, size, color, qty } = z
      .object({
        shoe: z.string(),
        size: z.string(),
        color: z.string(),
        qty: z.number().int().min(0).max(10),
      })
      .parse(req.body);
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) throw new HttpError(404, "Cart is empty.");
    const i = cart.items.findIndex(
      (x) => String(x.shoe) === shoe && x.size === size && x.color === color,
    );
    if (i < 0) throw new HttpError(404, "Cart item not found.");
    if (qty === 0) cart.items.splice(i, 1);
    else cart.items[i].qty = qty;
    await cart.save();
    res.json(await cart.populate("items.shoe"));
  }),
);
router.delete(
  "/cart",
  auth,
  asyncHandler(async (req, res) => {
    await Cart.deleteOne({ user: req.user.id });
    res.json({ items: [] });
  }),
);
router.post(
  "/payments/create-order",
  auth,
  asyncHandler(async (req, res) => {
    const key = String(req.body.idempotencyKey || "").slice(0, 100);
    if (!key) throw new HttpError(400, "Idempotency key is required.");
    const existing = await Order.findOne({
      user: req.user.id,
      idempotencyKey: key,
      paymentStatus: "CREATED",
    });
    if (existing?.paypalOrderId)
      return res.json({
        orderId: existing.paypalOrderId,
        storeOrderId: existing.id,
        amounts: existing.amounts,
      });
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.shoe",
    );
    if (!cart?.items.length) throw new HttpError(400, "Your cart is empty.");
    const items = [];
    for (const line of cart.items) {
      const shoe = line.shoe;
      if (!shoe)
        throw new HttpError(409, "A shoe in your cart is no longer available.");
      const variant = shoe.variants.find(
        (v) => v.size === line.size && v.color === line.color,
      );
      if (!variant || variant.stock < line.qty)
        throw new HttpError(
          409,
          `${shoe.name} in ${line.size} / ${line.color} has insufficient stock.`,
        );
      items.push({
        shoe: shoe.id,
        name: shoe.name,
        brand: shoe.brand,
        image: shoe.images[0],
        price: shoe.price,
        size: line.size,
        color: line.color,
        qty: line.qty,
      });
    }
    const amounts = setOrderAmount(items);
    let order = await Order.create({
      user: req.user.id,
      items,
      amounts,
      idempotencyKey: key,
    });
    try {
      const pp = await paypalRequest(
        req.app.locals.env,
        "/v2/checkout/orders",
        {
          method: "POST",
          headers: { "PayPal-Request-Id": key.slice(0, 36) },
          body: JSON.stringify({
            intent: "CAPTURE",
            purchase_units: [
              {
                reference_id: String(order.id),
                custom_id: String(order.id),
                amount: {
                  currency_code: "USD",
                  value: amounts.total.toFixed(2),
                  breakdown: {
                    item_total: {
                      currency_code: "USD",
                      value: amounts.subtotal.toFixed(2),
                    },
                    shipping: {
                      currency_code: "USD",
                      value: amounts.shipping.toFixed(2),
                    },
                    tax_total: {
                      currency_code: "USD",
                      value: amounts.tax.toFixed(2),
                    },
                  },
                },
                items: items.map((i) => ({
                  name: i.name.slice(0, 120),
                  quantity: String(i.qty),
                  unit_amount: {
                    currency_code: "USD",
                    value: i.price.toFixed(2),
                  },
                })),
              },
            ],
            application_context: {
              shipping_preference: "NO_SHIPPING",
              user_action: "PAY_NOW",
            },
          }),
        },
      );
      order.paypalOrderId = pp.id;
      await order.save();
      res.status(201).json({ orderId: pp.id, storeOrderId: order.id, amounts });
    } catch (e) {
      order.paymentStatus = "FAILED";
      order.failureReason = e.message;
      await order.save();
      throw e;
    }
  }),
);
router.post(
  "/payments/capture-order",
  auth,
  asyncHandler(async (req, res) => {
    const { orderID, shippingAddress } = z
      .object({ orderID: z.string(), shippingAddress: addressSchema })
      .parse(req.body);
    let order = await Order.findOne({
      user: req.user.id,
      paypalOrderId: orderID,
    });
    if (!order) throw new HttpError(404, "Payment order not found.");
    if (order.paymentStatus === "SUCCESS") return res.json({ order });
    if (order.paymentStatus !== "CREATED")
      throw new HttpError(409, "This order can no longer be captured.");
    const pp = await paypalRequest(
      req.app.locals.env,
      `/v2/checkout/orders/${encodeURIComponent(orderID)}/capture`,
      { method: "POST", body: "{}" },
    );
    const capture = pp.purchase_units?.[0]?.payments?.captures?.[0];
    const paid = Number(capture?.amount?.value);
    if (
      pp.status !== "COMPLETED" ||
      capture?.status !== "COMPLETED" ||
      capture?.amount?.currency_code !== order.amounts.currency ||
      Math.abs(paid - order.amounts.total) > 0.001
    ) {
      order.paymentStatus = "FAILED";
      order.failureReason =
        "PayPal capture status or amount did not match the order.";
      await order.save();
      throw new HttpError(
        402,
        "Payment could not be verified. No order was confirmed.",
      );
    }
    for (const item of order.items) {
      const changed = await Shoe.updateOne(
        {
          _id: item.shoe,
          variants: {
            $elemMatch: {
              size: item.size,
              color: item.color,
              stock: { $gte: item.qty },
            },
          },
        },
        { $inc: { "variants.$.stock": -item.qty } },
      );
      if (!changed.modifiedCount) {
        order.paymentStatus = "FAILED";
        order.failureReason = "Stock changed during checkout.";
        await order.save();
        throw new HttpError(
          409,
          "Stock changed while payment was processing. Please contact support.",
        );
      }
    }
    order.paymentStatus = "SUCCESS";
    order.fulfillmentStatus = "PROCESSING";
    order.captureId = capture.id;
    order.shippingAddress = shippingAddress;
    await order.save();
    await Cart.deleteOne({ user: req.user.id });
    res.json({ order });
  }),
);
router.post(
  "/payments/cancel-order",
  auth,
  asyncHandler(async (req, res) => {
    const order = await Order.findOne({
      user: req.user.id,
      paypalOrderId: req.body.orderID,
    });
    if (!order) throw new HttpError(404, "Payment order not found.");
    if (order.paymentStatus === "CREATED") {
      order.paymentStatus = "CANCELLED";
      order.fulfillmentStatus = "CANCELLED";
      await order.save();
    }
    res.json({ order });
  }),
);
router.post(
  "/payments/refund",
  auth,
  asyncHandler(async (req, res) => {
    const order = await ownedOrder(req, req.body.orderId);
    if (
      order.paymentStatus !== "SUCCESS" ||
      !["DELIVERED", "PROCESSING", "SHIPPED"].includes(order.fulfillmentStatus)
    )
      throw new HttpError(400, "Only paid orders can be returned.");
    const returnStart = order.deliveredAt || order.updatedAt;
    if (Date.now() - returnStart.getTime() > 7 * 86400000)
      throw new HttpError(400, "The 7-day return window has passed.");
    if (order.refund?.status === "REQUESTED")
      throw new HttpError(409, "A refund request is already open.");
    order.refund = {
      status: "REQUESTED",
      reason: String(req.body.reason || "Customer return request").slice(
        0,
        500,
      ),
      requestedAt: new Date(),
      amount: order.amounts.total,
    };
    await order.save();
    res.json({ order });
  }),
);
router.post(
  "/payments/webhook",
  asyncHandler(async (req, res) => {
    const event = req.body;
    if (!event?.id) throw new HttpError(400, "Invalid webhook event.");
    if (req.app.locals.env.PAYPAL_WEBHOOK_ID) {
      const verification = await paypalRequest(
        req.app.locals.env,
        "/v1/notifications/verify-webhook-signature",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Paypal-Auth-Algo": req.headers["paypal-auth-algo"] || "",
            "Paypal-Cert-Url": req.headers["paypal-cert-url"] || "",
            "Paypal-Transmission-Id":
              req.headers["paypal-transmission-id"] || "",
            "Paypal-Transmission-Sig":
              req.headers["paypal-transmission-sig"] || "",
            "Paypal-Transmission-Time":
              req.headers["paypal-transmission-time"] || "",
          },
          body: JSON.stringify({
            auth_algo: req.headers["paypal-auth-algo"],
            cert_url: req.headers["paypal-cert-url"],
            transmission_id: req.headers["paypal-transmission-id"],
            transmission_sig: req.headers["paypal-transmission-sig"],
            transmission_time: req.headers["paypal-transmission-time"],
            webhook_id: req.app.locals.env.PAYPAL_WEBHOOK_ID,
            webhook_event: event,
          }),
        },
      );
      if (verification.verification_status !== "SUCCESS")
        throw new HttpError(
          401,
          "PayPal webhook signature verification failed.",
        );
    } else {
      if (req.app.locals.env.NODE_ENV === "production")
        throw new HttpError(503, "Webhook verification is not configured.");
      console.warn(
        "PayPal webhook signature skipped: PAYPAL_WEBHOOK_ID is empty (development only).",
      );
    }
    try {
      await WebhookEvent.create({
        eventId: event.id,
        eventType: event.event_type,
      });
    } catch (e) {
      if (e.code === 11000)
        return res.json({ received: true, duplicate: true });
      throw e;
    }
    const resource = event.resource || {},
      paypalId =
        resource.supplementary_data?.related_ids?.order_id || resource.id;
    const order = await Order.findOne({
      $or: [{ paypalOrderId: paypalId }, { captureId: resource.id }],
    });
    if (order) {
      if (
        event.event_type === "PAYMENT.CAPTURE.COMPLETED" &&
        order.paymentStatus === "CREATED"
      ) {
        order.paymentStatus = "SUCCESS";
        order.captureId = resource.id;
      }
      if (event.event_type === "PAYMENT.CAPTURE.DENIED") {
        order.paymentStatus = "FAILED";
        order.failureReason = "PayPal reported a denied capture.";
      }
      if (event.event_type === "PAYMENT.CAPTURE.REFUNDED") {
        order.paymentStatus = "REFUNDED";
        await restoreStock(order);
      }
      if (
        event.event_type === "CHECKOUT.ORDER.APPROVED" &&
        order.paymentStatus === "CREATED"
      )
        console.log(
          `PayPal order ${order.paypalOrderId} approved; waiting for client capture.`,
        );
      await order.save();
    }
    res.json({ received: true });
  }),
);
router.get(
  "/orders",
  auth,
  asyncHandler(async (req, res) =>
    res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 })),
  ),
);
router.get(
  "/orders/:id",
  auth,
  asyncHandler(async (req, res) =>
    res.json(await ownedOrder(req, req.params.id)),
  ),
);
const adminRoute = express.Router();
adminRoute.use(auth, admin);
adminRoute.get(
  "/stats",
  asyncHandler(async (_req, res) => {
    const [orders, revenue, refunds, top] = await Promise.all([
      Order.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: "SUCCESS" } },
        { $group: { _id: null, total: { $sum: "$amounts.total" } } },
      ]),
      Order.countDocuments({ paymentStatus: "REFUNDED" }),
      Order.aggregate([
        { $unwind: "$items" },
        { $group: { _id: "$items.name", units: { $sum: "$items.qty" } } },
        { $sort: { units: -1 } },
        { $limit: 5 },
      ]),
    ]);
    res.json({ orders, revenue: revenue[0]?.total || 0, refunds, top });
  }),
);
adminRoute.get(
  "/payments",
  asyncHandler(async (_req, res) =>
    res.json(
      await Order.find().sort({ createdAt: -1 }).populate("user", "name email"),
    ),
  ),
);
adminRoute.get(
  "/refunds",
  asyncHandler(async (_req, res) =>
    res.json(
      await Order.find({ "refund.status": { $exists: true } })
        .sort({ updatedAt: -1 })
        .populate("user", "name email"),
    ),
  ),
);
adminRoute.get(
  "/failed-payments",
  asyncHandler(async (_req, res) =>
    res.json(
      await Order.find({ paymentStatus: "FAILED" }).sort({ updatedAt: -1 }),
    ),
  ),
);
adminRoute.post(
  "/orders/:id/cancel",
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order) throw new HttpError(404, "Order not found.");
    if (order.paymentStatus === "SUCCESS")
      throw new HttpError(409, "Paid orders must be refunded through PayPal.");
    order.paymentStatus = "CANCELLED";
    order.fulfillmentStatus = "CANCELLED";
    await order.save();
    res.json(order);
  }),
);
adminRoute.put(
  "/orders/:id/status",
  asyncHandler(async (req, res) => {
    const { status, trackingNumber } = z
      .object({
        status: z.enum(["PROCESSING", "SHIPPED", "DELIVERED"]),
        trackingNumber: z.string().optional(),
      })
      .parse(req.body);
    const update = { fulfillmentStatus: status, trackingNumber };
    if (status === "DELIVERED") update.deliveredAt = new Date();
    const order = await Order.findByIdAndUpdate(req.params.id, update, {
      new: true,
    });
    if (!order) throw new HttpError(404, "Order not found.");
    res.json(order);
  }),
);
adminRoute.post(
  "/orders/:id/refund",
  asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (!order?.captureId)
      throw new HttpError(404, "Captured order not found.");
    if (
      !["SUCCESS"].includes(order.paymentStatus) ||
      !["REQUESTED", "APPROVED"].includes(order.refund?.status)
    )
      throw new HttpError(409, "There is no pending refund request.");
    const pp = await paypalRequest(
      req.app.locals.env,
      `/v2/payments/captures/${encodeURIComponent(order.captureId)}/refund`,
      {
        method: "POST",
        body: JSON.stringify({
          amount: {
            value: order.amounts.total.toFixed(2),
            currency_code: order.amounts.currency,
          },
          note_to_payer: String(req.body.note || "Order refund").slice(0, 255),
        }),
      },
    );
    order.paymentStatus = "REFUNDED";
    order.refund = {
      ...order.refund.toObject(),
      status: "COMPLETED",
      refundId: pp.id,
      amount: Number(pp.amount?.value || order.amounts.total),
    };
    await restoreStock(order);
    await order.save();
    res.json(order);
  }),
);
adminRoute.get(
  "/reports/:kind.csv",
  asyncHandler(async (req, res) => {
    if (!["payments", "refunds"].includes(req.params.kind))
      throw new HttpError(404, "Report not found.");
    const orders = await Order.find(
      req.params.kind === "payments"
        ? {}
        : { "refund.status": { $exists: true } },
    ).populate("user", "email");
    const fields = [
      "Order ID",
      "Customer",
      "PayPal Order ID",
      "Capture ID",
      "Payment Status",
      "Amount",
      "Currency",
      "Created",
    ];
    const lines = [
      fields.join(","),
      ...orders.map((o) =>
        [
          o.id,
          o.user?.email,
          o.paypalOrderId,
          o.captureId,
          o.paymentStatus,
          o.amounts?.total,
          o.amounts?.currency,
          o.createdAt?.toISOString(),
        ]
          .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`)
          .join(","),
      ),
    ];
    res
      .type("text/csv")
      .attachment(`${req.params.kind}.csv`)
      .send(lines.join("\r\n"));
  }),
);
adminRoute.get(
  "/shoes",
  asyncHandler(async (_req, res) =>
    res.json(await Shoe.find().sort({ name: 1 })),
  ),
);
adminRoute.post(
  "/shoes",
  asyncHandler(async (req, res) =>
    res.status(201).json(await Shoe.create(req.body)),
  ),
);
adminRoute.put(
  "/shoes/:id",
  asyncHandler(async (req, res) => {
    const shoe = await Shoe.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!shoe) throw new HttpError(404, "Shoe not found.");
    res.json(shoe);
  }),
);
adminRoute.delete(
  "/shoes/:id",
  asyncHandler(async (req, res) => {
    await Shoe.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  }),
);
export default function createApp(env) {
  const app = express();
  app.locals.env = env;
  if (env.NODE_ENV === "production") app.set("trust proxy", 1);
  app.use(helmet());
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN.split(",").map((x) => x.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "1mb" }));
  app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }));
  app.use("/api/payments", rateLimit({ windowMs: 15 * 60 * 1000, limit: 40 }));
  app.use("/api", router);
  app.use("/api/admin", adminRoute);
  app.use((err, _req, res, _next) => {
    if (err instanceof z.ZodError)
      return res
        .status(400)
        .json({
          error: {
            message: "Please check the submitted fields.",
            details: err.issues.map((i) => ({
              field: i.path.join("."),
              message: i.message,
            })),
          },
        });
    if (err.name === "CastError")
      return res
        .status(400)
        .json({ error: { message: "Invalid identifier." } });
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res
      .status(status)
      .json({
        error: {
          message:
            status >= 500
              ? "Something went wrong. Please try again."
              : err.message,
        },
      });
  });
  return app;
}
