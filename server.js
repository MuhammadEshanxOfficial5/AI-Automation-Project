"use strict";

const crypto = require("node:crypto");
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const ROOT = __dirname;
const MAX_BODY_BYTES = 16 * 1024;
const PRODUCTS = new Map([
  ["mouse-viper", { name: "Viper X Pro Wireless Gaming Mouse", cents: 7999 }],
  ["keyboard-apex", { name: "Apex 75 RGB Mechanical Keyboard", cents: 12999 }],
  ["headset-sonic", { name: "Sonic Pro 7.1 Surround Headset", cents: 8999 }],
  ["pad-control", { name: "Control XL Extended RGB Mouse Pad", cents: 3499 }],
  ["gpu-rtx", { name: "GeForce RTX 4070 SUPER 12GB", cents: 62999 }],
  ["ssd-nvme", { name: "Falcon 2TB NVMe Gen4 SSD", cents: 13999 }],
  ["hdd-iron", { name: "IronWolf 4TB Performance HDD", cents: 10499 }],
  ["case-phantom", { name: "Phantom Airflow ATX Mid-Tower Case", cents: 11999 }],
  ["ram-venom", { name: "Venom RGB DDR5 32GB 6000MHz", cents: 10999 }],
  ["cpu-ryzen", { name: "Ryzen 7 7800X3D Desktop Processor", cents: 38999 }],
  ["board-strike", { name: "Strike X670E WiFi Gaming Motherboard", cents: 27999 }],
  ["psu-titan", { name: "Titan 850W 80+ Gold Fully Modular PSU", cents: 12999 }],
  ["cooler-frost", { name: "FrostFlow 360 ARGB Liquid CPU Cooler", cents: 15999 }],
  ["monitor-pulse", { name: "Pulse 27-inch QHD 165Hz Gaming Monitor", cents: 29999 }],
  ["accessory-stream", { name: "StreamDeck Mini Creator Control Pad", cents: 6999 }],
  ["mouse-phantom", { name: "Phantom Featherlight 58g Gaming Mouse", cents: 5499 }],
  ["keyboard-tkl", { name: "Nova TKL Hot-Swap Mechanical Keyboard", cents: 9999 }],
  ["headset-wireless", { name: "Atmos Wireless Gaming Headset", cents: 14999 }]
]);
const PUBLIC_FILES = new Set([
  "index.html", "shop.html", "deals.html", "new-arrivals.html", "about.html", "support.html",
  "checkout.html", "account.html", "login.html", "register.html", "order-confirmation.html", "checkout-success.html", "checkout-cancel.html",
  "style.css", "script.js", "checkout.js", "account.js", "auth-page.js", "order.js", "demo-payment-provider.js", "paypal-checkout.js",
  "gamer-beast-claws.svg", "gamer-beast-e5-logo.svg", "gamer-beast-mark.svg", "gaming-pc.png"
]);
const CONTENT_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml"
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

class PayPalConfigurationError extends Error {}

class PayPalApiError extends Error {}

class SupabaseConfigurationError extends Error {}

class SupabaseApiError extends Error {}

function normalizeDemoOrder(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "The order request is invalid.");
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const sessionId = body && body.checkoutSessionId;
  const customer = body && body.customer;
  const accountEmail = body && body.accountEmail;

  if (typeof sessionId !== "string" ||
      !/^(?:[a-f0-9]{32}|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(sessionId)) {
    throw new HttpError(400, "The checkout session is invalid.");
  }
  if (!customer || typeof customer !== "object" || Array.isArray(customer) ||
      typeof customer.name !== "string" || customer.name.trim().length < 2 || customer.name.length > 80 ||
      typeof customer.email !== "string" || customer.email.length > 254 || !emailPattern.test(customer.email) ||
      typeof customer.phone !== "string" || customer.phone.length > 30 ||
      typeof customer.address !== "string" || customer.address.trim().length < 8 || customer.address.length > 160) {
    throw new HttpError(400, "Customer details are invalid.");
  }
  if (accountEmail !== null && accountEmail !== undefined &&
      (typeof accountEmail !== "string" || accountEmail.length > 254 || !emailPattern.test(accountEmail))) {
    throw new HttpError(400, "The account email is invalid.");
  }
  if (!["card", "wallet", "cod"].includes(body.paymentMethod)) {
    throw new HttpError(400, "The demo payment method is invalid.");
  }
  if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > PRODUCTS.size) {
    throw new HttpError(400, "The order items are invalid.");
  }

  const seen = new Set();
  const items = body.items.map(item => {
    if (!item || typeof item.id !== "string" || !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 || item.quantity > 999999 || seen.has(item.id)) {
      throw new HttpError(400, "The order items are invalid.");
    }
    const product = PRODUCTS.get(item.id);
    if (!product) throw new HttpError(400, "The order contains an unavailable product.");
    seen.add(item.id);
    return {
      id: item.id,
      name: product.name,
      quantity: item.quantity,
      unitPrice: product.cents / 100,
      lineTotal: product.cents * item.quantity / 100
    };
  });
  const subtotalCents = items.reduce((sum, item) => sum + Math.round(item.lineTotal * 100), 0);
  const shippingCents = subtotalCents >= 15000 ? 0 : 999;
  const orderDate = new Date().toISOString();
  const paymentStatus = body.paymentMethod === "cod" ? "DEMO_COD_PENDING" : "DEMO_APPROVED";

  return {
    orderId: `BEAST-${orderDate.slice(0, 10).replaceAll("-", "")}-${crypto.randomUUID().toUpperCase()}`,
    checkoutSessionId: sessionId,
    accountEmail: accountEmail || null,
    customerEmail: customer.email.trim().toLowerCase(),
    customer: {
      name: customer.name.trim(),
      email: customer.email.trim().toLowerCase(),
      phone: customer.phone.trim(),
      address: customer.address.trim()
    },
    items,
    subtotal: subtotalCents / 100,
    shipping: shippingCents / 100,
    total: (subtotalCents + shippingCents) / 100,
    paymentMethod: body.paymentMethod,
    paymentStatus,
    paymentMessage: "Demo payment simulation completed. No funds were transferred.",
    orderDate
  };
}

class SupabaseOrdersClient {
  constructor(env = process.env, fetchImpl = globalThis.fetch) {
    this.env = env;
    this.fetch = fetchImpl;
  }

  getConfig() {
    const projectUrl = this.env.SUPABASE_URL;
    const serviceRoleKey = this.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!projectUrl && !serviceRoleKey) return null;
    if (!projectUrl || !serviceRoleKey) {
      throw new SupabaseConfigurationError("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must both be configured.");
    }

    let url;
    try {
      url = new URL(projectUrl);
    } catch {
      throw new SupabaseConfigurationError("SUPABASE_URL must be a valid project URL.");
    }
    if ((url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) ||
        url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
      throw new SupabaseConfigurationError("SUPABASE_URL must be an HTTPS project URL.");
    }
    return { projectUrl: url.origin, serviceRoleKey };
  }

  isConfigured() {
    return this.getConfig() !== null;
  }

  async request(config, url, options = {}) {
    const response = await this.fetch(url, {
      ...options,
      headers: {
        apikey: config.serviceRoleKey,
        Authorization: `Bearer ${config.serviceRoleKey}`,
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    const text = await response.text();
    let result;
    try {
      result = text ? JSON.parse(text) : null;
    } catch {
      throw new SupabaseApiError("Supabase returned an invalid response.");
    }
    if (!response.ok) throw new SupabaseApiError(`Supabase request failed with status ${response.status}.`);
    return result;
  }

  async createOrder(order) {
    const config = this.getConfig();
    if (!config) throw new SupabaseConfigurationError("Supabase order storage is not configured.");

    const row = {
      order_id: order.orderId,
      checkout_session_id: order.checkoutSessionId,
      account_email: order.accountEmail,
      customer_email: order.customerEmail,
      customer: order.customer,
      items: order.items,
      subtotal: order.subtotal,
      shipping: order.shipping,
      total: order.total,
      payment_method: order.paymentMethod,
      payment_status: order.paymentStatus,
      payment_message: order.paymentMessage,
      order_date: order.orderDate
    };
    const endpoint = `${config.projectUrl}/rest/v1/orders?on_conflict=checkout_session_id`;
    const inserted = await this.request(config, endpoint, {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
      body: JSON.stringify(row)
    });
    if (Array.isArray(inserted) && inserted.length > 0) return this.fromRow(inserted[0]);

    const query = new URLSearchParams({
      select: "*",
      checkout_session_id: `eq.${order.checkoutSessionId}`
    });
    const existing = await this.request(config, `${config.projectUrl}/rest/v1/orders?${query}`);
    if (!Array.isArray(existing) || !existing[0]) {
      throw new SupabaseApiError("Supabase did not return the saved order.");
    }
    return this.fromRow(existing[0]);
  }

  fromRow(row) {
    return {
      orderId: row.order_id,
      checkoutSessionId: row.checkout_session_id,
      accountEmail: row.account_email,
      customerEmail: row.customer_email,
      customer: row.customer,
      items: row.items,
      subtotal: Number(row.subtotal),
      shipping: Number(row.shipping),
      total: Number(row.total),
      paymentMethod: row.payment_method,
      paymentStatus: row.payment_status,
      paymentMessage: row.payment_message,
      orderDate: row.order_date
    };
  }
}

function normalizeCart(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > PRODUCTS.size) {
    throw new HttpError(400, "Your cart is empty or invalid.");
  }

  const seen = new Set();
  return items.map(item => {
    if (!item || typeof item.id !== "string" || !Number.isInteger(item.quantity) ||
        item.quantity < 1 || item.quantity > 10 || seen.has(item.id)) {
      throw new HttpError(400, "Your cart contains an invalid item or quantity.");
    }

    const product = PRODUCTS.get(item.id);
    if (!product) throw new HttpError(400, "Your cart contains an unavailable product.");
    seen.add(item.id);
    return { id: item.id, name: product.name, quantity: item.quantity, unitCents: product.cents };
  });
}

function toAmount(cents) {
  return (cents / 100).toFixed(2);
}

function getAllowedOrigins(siteOrigin, configuredOrigins) {
  const allowedOrigins = new Set([siteOrigin]);
  const siteHostname = new URL(siteOrigin).hostname;
  const localHosts = ["localhost", "127.0.0.1"];

  if (localHosts.includes(siteHostname) && !configuredOrigins) {
    for (const host of localHosts) {
      for (const port of [3000, 5500]) {
        allowedOrigins.add(`http://${host}:${port}`);
      }
    }
  }

  if (configuredOrigins) {
    for (const candidate of configuredOrigins.split(",")) {
      const value = candidate.trim();
      if (!value) continue;
      let origin;
      try {
        origin = new URL(value);
      } catch {
        throw new PayPalConfigurationError("CHECKOUT_ALLOWED_ORIGINS must contain comma-separated web origins.");
      }
      if ((origin.protocol !== "http:" && origin.protocol !== "https:") ||
          origin.pathname !== "/" || origin.search || origin.hash ||
          origin.username || origin.password) {
        throw new PayPalConfigurationError("CHECKOUT_ALLOWED_ORIGINS must contain comma-separated web origins.");
      }
      allowedOrigins.add(origin.origin);
    }
  }

  return allowedOrigins;
}

function createCheckoutSignature(nonce, secret) {
  return crypto.createHmac("sha256", secret).update(nonce).digest("hex");
}

function createCustomId(secret) {
  const nonce = crypto.randomBytes(16).toString("hex");
  return `${nonce}.${createCheckoutSignature(nonce, secret)}`;
}

function verifyCustomId(value, secret) {
  if (typeof value !== "string") return false;
  const [nonce, signature, ...extra] = value.split(".");
  if (extra.length || !/^[a-f0-9]{32}$/.test(nonce || "") || !/^[a-f0-9]{64}$/.test(signature || "")) {
    return false;
  }

  const expected = Buffer.from(createCheckoutSignature(nonce, secret), "hex");
  const received = Buffer.from(signature, "hex");
  return crypto.timingSafeEqual(expected, received);
}

class PayPalClient {
  constructor(env = process.env, fetchImpl = globalThis.fetch) {
    this.env = env;
    this.fetch = fetchImpl;
    this.cachedToken = null;
    this.tokenExpiresAt = 0;
  }

  getConfig() {
    const clientId = this.env.PAYPAL_CLIENT_ID;
    const clientSecret = this.env.PAYPAL_CLIENT_SECRET;
    const environment = this.env.PAYPAL_ENV || "sandbox";
    if (!clientId || !clientSecret) {
      throw new PayPalConfigurationError("PayPal client credentials are missing.");
    }
    if (environment !== "sandbox" && environment !== "live") {
      throw new PayPalConfigurationError("PAYPAL_ENV must be sandbox or live.");
    }

    let siteUrl;
    try {
      siteUrl = new URL(this.env.SITE_BASE_URL || `http://localhost:${this.env.PORT || 3000}`);
    } catch {
      throw new PayPalConfigurationError("SITE_BASE_URL must be a valid absolute URL.");
    }
    if (environment === "live" && siteUrl.protocol !== "https:") {
      throw new PayPalConfigurationError("Live PayPal checkout requires an HTTPS SITE_BASE_URL.");
    }

    return {
      clientId,
      clientSecret,
      apiBaseUrl: environment === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com",
      siteBaseUrl: siteUrl.origin
    };
  }

  async getAccessToken(config) {
    if (this.cachedToken && Date.now() < this.tokenExpiresAt - 60_000) return this.cachedToken;

    const response = await this.fetch(`${config.apiBaseUrl}/v1/oauth2/token`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.clientId}:${config.clientSecret}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: "grant_type=client_credentials"
    });
    const result = await this.readJson(response);
    if (!response.ok || typeof result.access_token !== "string") {
      throw new PayPalApiError("PayPal authentication failed.");
    }

    this.cachedToken = result.access_token;
    this.tokenExpiresAt = Date.now() + Number(result.expires_in || 0) * 1000;
    return this.cachedToken;
  }

  async readJson(response) {
    const text = await response.text();
    try {
      return text ? JSON.parse(text) : {};
    } catch {
      throw new PayPalApiError("PayPal returned an invalid response.");
    }
  }

  async request(config, urlPath, options = {}) {
    const accessToken = await this.getAccessToken(config);
    const response = await this.fetch(`${config.apiBaseUrl}${urlPath}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });
    const result = await this.readJson(response);
    if (!response.ok) throw new PayPalApiError(`PayPal request failed with status ${response.status}.`);
    return result;
  }

  async createOrder(items, returnOrigin) {
    const config = this.getConfig();
    const checkoutOrigin = returnOrigin || config.siteBaseUrl;
    const totalCents = items.reduce((sum, item) => sum + item.unitCents * item.quantity, 0);
    const amount = toAmount(totalCents);
    const currency = { currency_code: "USD" };
    const order = await this.request(config, "/v2/checkout/orders", {
      method: "POST",
      headers: { "PayPal-Request-Id": crypto.randomUUID() },
      body: JSON.stringify({
        intent: "CAPTURE",
        purchase_units: [{
          reference_id: "beast-e5-cart",
          custom_id: createCustomId(config.clientSecret),
          items: items.map(item => ({
            name: item.name,
            quantity: String(item.quantity),
            category: "PHYSICAL_GOODS",
            unit_amount: { ...currency, value: toAmount(item.unitCents) }
          })),
          amount: {
            ...currency,
            value: amount,
            breakdown: { item_total: { ...currency, value: amount } }
          }
        }],
        application_context: {
          brand_name: "Beast-E5 Technologies",
          user_action: "PAY_NOW",
          return_url: `${checkoutOrigin}/checkout-success.html`,
          cancel_url: `${checkoutOrigin}/checkout-cancel.html`
        }
      })
    });
    const approvalUrl = order.links?.find(link => link.rel === "approve" || link.rel === "payer-action")?.href;
    if (!order.id || !approvalUrl || !approvalUrl.startsWith("https://")) {
      throw new PayPalApiError("PayPal did not return a valid approval URL.");
    }
    return { orderId: order.id, approvalUrl };
  }

  async captureOrder(orderId) {
    const config = this.getConfig();
    const order = await this.request(config, `/v2/checkout/orders/${encodeURIComponent(orderId)}`, { method: "GET" });
    const customId = order.purchase_units?.[0]?.custom_id;
    if (!verifyCustomId(customId, config.clientSecret)) {
      throw new HttpError(403, "This PayPal order was not created by this store.");
    }
    if (order.status === "COMPLETED") return { orderId, status: "COMPLETED" };
    if (order.status !== "APPROVED") throw new HttpError(409, "This PayPal order has not been approved.");

    const result = await this.request(config, `/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
      method: "POST",
      headers: { "PayPal-Request-Id": crypto.randomUUID() },
      body: "{}"
    });
    if (result.status !== "COMPLETED") throw new PayPalApiError("PayPal did not complete the payment.");
    return { orderId, status: result.status };
  }
}

function sendJson(response, status, body) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(body));
}

async function readJsonBody(request) {
  if (!request.headers["content-type"]?.toLowerCase().startsWith("application/json")) {
    throw new HttpError(415, "Checkout requires a JSON request.");
  }
  if (Number(request.headers["content-length"]) > MAX_BODY_BYTES) {
    throw new HttpError(413, "Checkout request is too large.");
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > MAX_BODY_BYTES) throw new HttpError(413, "Checkout request is too large.");
    chunks.push(chunk);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "Checkout request is invalid.");
  }
}

function configureCors(request, response, allowedOrigins, allowedMethods = "POST, OPTIONS") {
  const origin = request.headers.origin;
  if (!origin) return null;
  let requestOrigin;
  try {
    requestOrigin = new URL(origin).origin;
    if (requestOrigin !== origin) throw new Error("Origin is not serialized.");
  } catch (error) {
    throw new HttpError(403, "Checkout request origin is invalid.");
  }
  if (!allowedOrigins.has(requestOrigin)) {
    throw new HttpError(403, "Cross-origin checkout requests are not allowed.");
  }

  response.setHeader("Access-Control-Allow-Origin", requestOrigin);
  response.setHeader("Access-Control-Allow-Methods", allowedMethods);
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");
  response.setHeader("Access-Control-Max-Age", "600");
  response.setHeader("Vary", "Origin");
  return requestOrigin;
}

function createServer({
  paypalClient = new PayPalClient(),
  ordersClient = new SupabaseOrdersClient(),
  siteBaseUrl
} = {}) {
  const port = Number(process.env.PORT || 3000);
  const siteUrl = new URL(siteBaseUrl || process.env.SITE_BASE_URL || `http://localhost:${port}`);
  const allowedOrigins = getAllowedOrigins(siteUrl.origin, process.env.CHECKOUT_ALLOWED_ORIGINS);

  return http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const captureMatch = url.pathname.match(/^\/api\/paypal\/orders\/([A-Z0-9-]+)\/capture$/i);

    try {
      const isCreateOrder = url.pathname === "/api/paypal/orders";
      const isSupabaseConfig = url.pathname === "/api/config";
      const isCreateDemoOrder = url.pathname === "/api/orders";
      let requestOrigin = null;
      if (isCreateOrder || captureMatch || isSupabaseConfig || isCreateDemoOrder) {
        const allowedMethods = isSupabaseConfig ? "GET, OPTIONS" : "POST, OPTIONS";
        requestOrigin = configureCors(request, response, allowedOrigins, allowedMethods);
        if (request.method === "OPTIONS") {
          response.writeHead(204);
          return response.end();
        }
      }

      if (isSupabaseConfig) {
        if (request.method !== "GET") {
          response.setHeader("Allow", "GET, OPTIONS");
          return sendJson(response, 405, { error: "Method not allowed." });
        }
        return sendJson(response, 200, { supabaseEnabled: ordersClient.isConfigured() });
      }

      if (isCreateDemoOrder) {
        if (request.method !== "POST") {
          response.setHeader("Allow", "POST, OPTIONS");
          return sendJson(response, 405, { error: "Method not allowed." });
        }
        const body = await readJsonBody(request);
        const order = normalizeDemoOrder(body);
        return sendJson(response, 201, await ordersClient.createOrder(order));
      }

      if (isCreateOrder) {
        if (request.method !== "POST") {
          response.setHeader("Allow", "POST");
          return sendJson(response, 405, { error: "Method not allowed." });
        }
        const body = await readJsonBody(request);
        const items = normalizeCart(body && body.items);
        const order = await paypalClient.createOrder(items, requestOrigin || siteUrl.origin);
        return sendJson(response, 201, order);
      }

      if (captureMatch) {
        if (request.method !== "POST") {
          response.setHeader("Allow", "POST");
          return sendJson(response, 405, { error: "Method not allowed." });
        }
        const order = await paypalClient.captureOrder(captureMatch[1]);
        return sendJson(response, 200, order);
      }

      if (url.pathname.startsWith("/api/")) return sendJson(response, 404, { error: "Not found." });
      if (request.method !== "GET" && request.method !== "HEAD") {
        response.setHeader("Allow", "GET, HEAD");
        return sendJson(response, 405, { error: "Method not allowed." });
      }

      const requestedFile = decodeURIComponent(url.pathname === "/" ? "index.html" : url.pathname.slice(1));
      if (!PUBLIC_FILES.has(requestedFile)) return sendJson(response, 404, { error: "Not found." });
      const filePath = path.join(ROOT, requestedFile);
      const contents = await fs.promises.readFile(filePath);
      response.writeHead(200, {
        "Content-Type": CONTENT_TYPES[path.extname(requestedFile)],
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin"
      });
      response.end(request.method === "HEAD" ? undefined : contents);
    } catch (error) {
      if (response.headersSent) {
        response.destroy();
        return;
      }
      if (error instanceof HttpError) return sendJson(response, error.status, { error: error.message });
      if (error instanceof PayPalConfigurationError) {
        return sendJson(response, 503, { error: "PayPal checkout is not configured on the server." });
      }
      if (error instanceof SupabaseConfigurationError) {
        return sendJson(response, 503, { error: "Supabase order storage is not configured correctly." });
      }
      if (error instanceof SupabaseApiError) {
        console.error("Supabase order request failed:", error.message);
        return sendJson(response, 502, { error: "Could not save the order to Supabase. Please try again." });
      }
      console.error("Checkout request failed:", error.message);
      return sendJson(response, 502, { error: "Unable to process PayPal checkout. Please try again." });
    }
  });
}

if (require.main === module) {
  const server = createServer();
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || "127.0.0.1";
  server.listen(port, host, () => {
    console.log(`Beast-E5 storefront running at http://${host}:${port}`);
  });
}

module.exports = {
  createServer,
  normalizeCart,
  normalizeDemoOrder,
  PayPalClient,
  SupabaseOrdersClient
};
