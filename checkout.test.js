"use strict";

const assert = require("node:assert/strict");
const test = require("node:test");
const {
  createServer,
  normalizeCart,
  normalizeDemoOrder,
  PayPalClient,
  SupabaseOrdersClient
} = require("./server");

test("demo order API recalculates trusted catalog totals and validates order data", async t => {
  let savedOrder;
  const server = createServer({
    ordersClient: {
      isConfigured: () => false,
      async createOrder(order) {
        savedOrder = order;
        return order;
      }
    }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => {
    server.closeAllConnections();
    server.close(resolve);
  }));
  const endpoint = `http://127.0.0.1:${server.address().port}`;
  const payload = {
    checkoutSessionId: "123e4567-e89b-12d3-a456-426614174000",
    accountEmail: "gamer@example.com",
    customer: {
      name: "Test Gamer",
      email: "gamer@example.com",
      phone: "555-0100",
      address: "123 Test Street"
    },
    items: [{ id: "mouse-viper", quantity: 1, unitPrice: 0.01 }],
    paymentMethod: "card"
  };

  const configResponse = await fetch(`${endpoint}/api/config`);
  assert.deepEqual(await configResponse.json(), { supabaseEnabled: false });

  const response = await fetch(`${endpoint}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  assert.equal(response.status, 201);
  const order = await response.json();
  assert.equal(order.subtotal, 79.99);
  assert.equal(order.shipping, 9.99);
  assert.equal(order.total, 89.98);
  assert.equal(order.paymentStatus, "DEMO_APPROVED");
  assert.match(order.orderId, /^BEAST-\d{8}-[A-F0-9-]+$/);
  assert.deepEqual(savedOrder, order);

  const invalidResponse = await fetch(`${endpoint}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, items: [{ id: "not-a-product", quantity: 1 }] })
  });
  assert.equal(invalidResponse.status, 400);
});

test("Supabase orders client writes only through the server role and maps saved rows", async () => {
  let requestUrl;
  let requestOptions;
  const client = new SupabaseOrdersClient({
    SUPABASE_URL: "https://project-ref.supabase.co",
    SUPABASE_SERVICE_ROLE_KEY: "server-only-test-key"
  }, async (url, options) => {
    requestUrl = url;
    requestOptions = options;
    const row = JSON.parse(options.body);
    return Response.json([{
      order_id: row.order_id,
      checkout_session_id: row.checkout_session_id,
      account_email: row.account_email,
      customer_email: row.customer_email,
      customer: row.customer,
      items: row.items,
      subtotal: "79.99",
      shipping: "9.99",
      total: "89.98",
      payment_method: row.payment_method,
      payment_status: row.payment_status,
      payment_message: row.payment_message,
      order_date: row.order_date
    }]);
  });

  const normalized = normalizeDemoOrder({
    checkoutSessionId: "123e4567-e89b-12d3-a456-426614174000",
    accountEmail: null,
    customer: {
      name: "Test Gamer",
      email: "gamer@example.com",
      phone: "",
      address: "123 Test Street"
    },
    items: [{ id: "mouse-viper", quantity: 1 }],
    paymentMethod: "wallet"
  });
  const saved = await client.createOrder(normalized);

  assert.equal(requestUrl, "https://project-ref.supabase.co/rest/v1/orders?on_conflict=checkout_session_id");
  assert.equal(requestOptions.method, "POST");
  assert.equal(requestOptions.headers.apikey, "server-only-test-key");
  assert.equal(requestOptions.headers.Authorization, "Bearer server-only-test-key");
  assert.equal(requestOptions.headers.Prefer, "resolution=ignore-duplicates,return=representation");
  assert.equal(saved.total, 89.98);
  assert.equal(saved.paymentMethod, "wallet");
});

test("PayPal checkout validates cart products and returns an approval link", async t => {
  let createdItems;
  let createdOrigin;
  let capturedOrderId;
  const server = createServer({
    siteBaseUrl: "http://localhost:3000",
    paypalClient: {
      async createOrder(items, returnOrigin) {
        createdItems = items;
        createdOrigin = returnOrigin;
        return { orderId: "PAYPAL-ORDER-123", approvalUrl: "https://www.sandbox.paypal.com/checkout" };
      },
      async captureOrder(orderId) {
        capturedOrderId = orderId;
        return { orderId, status: "COMPLETED" };
      }
    }
  });

  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => {
    server.closeAllConnections();
    server.close(resolve);
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const orderResponse = await fetch(`${baseUrl}/api/paypal/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "http://localhost:5500"
    },
    body: JSON.stringify({ items: [{ id: "mouse-viper", quantity: 2, price: 0.01 }] })
  });
  assert.equal(orderResponse.status, 201);
  assert.deepEqual(await orderResponse.json(), {
    orderId: "PAYPAL-ORDER-123",
    approvalUrl: "https://www.sandbox.paypal.com/checkout"
  });
  assert.equal(orderResponse.headers.get("access-control-allow-origin"), "http://localhost:5500");
  assert.equal(createdOrigin, "http://localhost:5500");
  assert.deepEqual(createdItems, [{
    id: "mouse-viper",
    name: "Viper X Pro Wireless Gaming Mouse",
    quantity: 2,
    unitCents: 7999
  }]);

  const invalidCartResponse = await fetch(`${baseUrl}/api/paypal/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ id: "unknown-product", quantity: 1 }] })
  });
  assert.equal(invalidCartResponse.status, 400);

  const captureResponse = await fetch(`${baseUrl}/api/paypal/orders/PAYPAL-ORDER-123/capture`, {
    method: "POST",
    headers: { Origin: "http://localhost:5500" }
  });
  assert.equal(captureResponse.status, 200);
  assert.equal(captureResponse.headers.get("access-control-allow-origin"), "http://localhost:5500");
  assert.deepEqual(await captureResponse.json(), {
    orderId: "PAYPAL-ORDER-123",
    status: "COMPLETED"
  });
  assert.equal(capturedOrderId, "PAYPAL-ORDER-123");

  const sourceResponse = await fetch(`${baseUrl}/server.js`);
  assert.equal(sourceResponse.status, 404);
});

test("checkout API handles preflight, rejects other origins, and returns JSON when PayPal credentials are missing", async t => {
  const server = createServer({
    paypalClient: new PayPalClient({})
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => {
    server.closeAllConnections();
    server.close(resolve);
  }));
  const endpoint = `http://127.0.0.1:${server.address().port}/api/paypal/orders`;
  const preflight = await fetch(endpoint, {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:5500",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type"
    }
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get("access-control-allow-origin"), "http://localhost:5500");
  assert.match(preflight.headers.get("access-control-allow-methods"), /POST/);

  const rejectedOrigin = await fetch(endpoint, {
    method: "POST",
    headers: { Origin: "http://attacker.example", "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ id: "mouse-viper", quantity: 1 }] })
  });
  assert.equal(rejectedOrigin.status, 403);
  assert.deepEqual(await rejectedOrigin.json(), {
    error: "Cross-origin checkout requests are not allowed."
  });

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { Origin: "http://localhost:5500", "Content-Type": "application/json" },
    body: JSON.stringify({ items: [{ id: "mouse-viper", quantity: 1 }] })
  });

  assert.equal(response.status, 503);
  assert.match(response.headers.get("content-type"), /application\/json/);
  assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5500");
  assert.deepEqual(await response.json(), {
    error: "PayPal checkout is not configured on the server."
  });
});

test("storefront serves local demo checkout, account, and order pages without payment credentials", async t => {
  const server = createServer({ paypalClient: new PayPalClient({}) });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise(resolve => {
    server.closeAllConnections();
    server.close(resolve);
  }));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  for (const file of [
    "checkout.html", "account.html", "login.html", "register.html", "order-confirmation.html",
    "checkout.js", "account.js", "auth-page.js", "order.js", "demo-payment-provider.js"
  ]) {
    const response = await fetch(`${baseUrl}/${file}`);
    assert.equal(response.status, 200, `${file} should be publicly served`);
  }
});

test("PayPal REST client creates an itemized order and captures only its signed order", async () => {
  const requests = [];
  let customId;
  const fetchMock = async (url, options = {}) => {
    requests.push({ url, options });
    if (url.endsWith("/v1/oauth2/token")) {
      return Response.json({ access_token: "sandbox-token", expires_in: 3600 });
    }
    if (url.endsWith("/v2/checkout/orders") && options.method === "POST") {
      const body = JSON.parse(options.body);
      customId = body.purchase_units[0].custom_id;
      return Response.json({
        id: "TEST-ORDER-123",
        links: [{ rel: "approve", href: "https://www.sandbox.paypal.com/checkout" }]
      });
    }
    if (url.endsWith("/v2/checkout/orders/TEST-ORDER-123") && options.method === "GET") {
      return Response.json({ status: "APPROVED", purchase_units: [{ custom_id: customId }] });
    }
    if (url.endsWith("/v2/checkout/orders/TEST-ORDER-123/capture") && options.method === "POST") {
      return Response.json({ status: "COMPLETED" });
    }
    throw new Error(`Unexpected PayPal request: ${url}`);
  };
  const client = new PayPalClient({
    PAYPAL_CLIENT_ID: "sandbox-client-id",
    PAYPAL_CLIENT_SECRET: "sandbox-secret",
    PAYPAL_ENV: "sandbox",
    SITE_BASE_URL: "https://store.example"
  }, fetchMock);

  const items = normalizeCart([{ id: "mouse-viper", quantity: 2 }]);
  const created = await client.createOrder(items, "https://checkout.example");
  assert.deepEqual(created, {
    orderId: "TEST-ORDER-123",
    approvalUrl: "https://www.sandbox.paypal.com/checkout"
  });
  const orderRequest = requests.find(request => request.url.endsWith("/v2/checkout/orders"));
  const orderBody = JSON.parse(orderRequest.options.body);
  assert.equal(orderBody.purchase_units[0].amount.value, "159.98");
  assert.equal(orderBody.purchase_units[0].items[0].unit_amount.value, "79.99");
  assert.equal(orderBody.application_context.return_url, "https://checkout.example/checkout-success.html");
  assert.equal(orderBody.application_context.cancel_url, "https://checkout.example/checkout-cancel.html");
  assert.match(customId, /^[a-f0-9]{32}\.[a-f0-9]{64}$/);

  const captured = await client.captureOrder("TEST-ORDER-123");
  assert.deepEqual(captured, { orderId: "TEST-ORDER-123", status: "COMPLETED" });
  assert.equal(requests.filter(request => request.url.endsWith("/v1/oauth2/token")).length, 1);
});
