export const paypalBase = (mode) =>
  mode === "live"
    ? "https://api-m.paypal.com"
    : "https://api-m.sandbox.paypal.com";

let cachedToken;
let tokenExpiresAt = 0;
let tokenRequest;

async function getAccessToken(env, base) {
  if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken;
  if (tokenRequest) return tokenRequest;

  tokenRequest = (async () => {
    const credentials = Buffer.from(
      `${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`,
    ).toString("base64");
    const response = await fetch(`${base}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    const data = await response.json();
    if (!response.ok)
      throw new Error(data.error_description || "PayPal authentication failed.");

    cachedToken = data.access_token;
    // Refresh a minute early so an in-flight payment never uses an expiring token.
    tokenExpiresAt = Date.now() + Math.max(0, data.expires_in - 60) * 1000;
    return cachedToken;
  })();

  try {
    return await tokenRequest;
  } finally {
    tokenRequest = undefined;
  }
}

export function warmPayPalToken(env) {
  return getAccessToken(env, paypalBase(env.PAYPAL_MODE));
}

export async function paypalRequest(env, path, options = {}) {
  const base = paypalBase(env.PAYPAL_MODE);
  const accessToken = await getAccessToken(env, base);
  const response = await fetch(`${base}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const data = response.status === 204 ? {} : await response.json();
  if (!response.ok) {
    const error = new Error(data.message || "PayPal request failed.");
    error.status = response.status;
    error.details = data;
    throw error;
  }
  return data;
}
