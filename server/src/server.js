import { loadEnv } from "./config/env.js";
import connectDB from "./config/db.js";
import createApp from "./app.js";
import bcrypt from "bcryptjs";
import { User } from "./models/index.js";
import { warmPayPalToken } from "./config/paypal.js";
try {
  const env = loadEnv();
  await connectDB(env.MONGODB_URI); 
  const existingAdmin = await User.findOne({ email: env.ADMIN_EMAIL });
  if (!existingAdmin) {
    await User.create({ name: env.ADMIN_NAME, email: env.ADMIN_EMAIL, passwordHash: await bcrypt.hash(env.ADMIN_PASSWORD, 12), role: "admin" });
    console.log(`Created admin account for ${env.ADMIN_EMAIL}`);
  } else if (existingAdmin.role !== "admin") {
    console.warn(`ADMIN_EMAIL ${env.ADMIN_EMAIL} belongs to a customer account; it was not promoted.`);
  }
  createApp(env).listen(env.PORT, () =>
    console.log(
      `API listening on http://localhost:${env.PORT} (${env.PAYPAL_MODE})`,
    ),
  );
  warmPayPalToken(env).catch((error) =>
    console.warn(`PayPal connection warmup failed: ${error.message}`),
  );
} catch (error) {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
}
