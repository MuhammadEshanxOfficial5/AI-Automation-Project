"use strict";

(function () {
const ORDER_STORAGE_KEY = "beast-e5-demo-orders-v1";
const ACCOUNTS_STORAGE_KEY = "beast-e5-demo-accounts-v1";
const CURRENT_ACCOUNT_KEY = "beast-e5-demo-current-account-v1";
const CHECKOUT_SESSION_KEY = "beast-e5-checkout-session-v1";
const CART_STORAGE_KEY = "beast-e5-cart-v1";
const SHIPPING_FEE = 9.99;
const FREE_SHIPPING_THRESHOLD = 150;
const MAX_CHECKOUT_QUANTITY = 999999;
const catalog = new Map((window.BEAST_PRODUCTS || []).map(product => [product.id, product]));
const form = document.querySelector("#checkout-form");
const itemsContainer = document.querySelector("#checkout-items");
const notice = document.querySelector("#checkout-notice");
const processing = document.querySelector("#checkout-processing");
const failurePanel = document.querySelector("#payment-failure");
const payButton = document.querySelector("#pay-button");
let session;
let sessionError;
try {
  session = readJson(CHECKOUT_SESSION_KEY, null);
} catch (error) {
  sessionError = error;
}
let checkoutItems = [];

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    throw new Error(`Could not read saved demo checkout data (${key}). Check browser storage and try again.`);
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    throw new Error(`Could not save demo data (${key}). Check available browser storage and try again.`);
  }
}

function validateSession(value) {
  if (!value || typeof value.id !== "string" || !["cart", "buy-now"].includes(value.mode) ||
      !Array.isArray(value.items) || value.items.length === 0 || value.items.length > catalog.size) {
    throw new Error("This checkout link is invalid or expired. Return to the shop and try again.");
  }

  const seen = new Set();
  return value.items.map(item => {
    if (!item || typeof item.id !== "string" || !Number.isInteger(item.quantity) ||
        item.quantity < 1 || item.quantity > MAX_CHECKOUT_QUANTITY || seen.has(item.id) || !catalog.has(item.id)) {
      throw new Error("The checkout contains an unavailable product or invalid quantity. Return to the shop and try again.");
    }
    seen.add(item.id);
    return { id: item.id, quantity: item.quantity };
  });
}

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function totals() {
  const subtotal = checkoutItems.reduce((sum, item) => sum + catalog.get(item.id).price * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return { subtotal, shipping, total: subtotal + shipping };
}

function renderItems() {
  itemsContainer.replaceChildren();
  checkoutItems.forEach(item => {
    const product = catalog.get(item.id);
    const row = document.createElement("article");
    row.className = "checkout-item";
    const image = document.createElement("img");
    image.src = window.BEAST_IMAGE_URL(product.image, 180);
    image.alt = product.name;
    image.addEventListener("error", () => { image.src = window.BEAST_FALLBACK_IMAGE_URL; }, { once: true });
    const details = document.createElement("div");
    details.className = "checkout-item-details";
    const name = document.createElement("strong");
    name.textContent = product.name;
    const unitPrice = document.createElement("small");
    unitPrice.textContent = `${formatPrice(product.price)} each`;
    const quantity = document.createElement("label");
    quantity.className = "checkout-quantity";
    quantity.textContent = "Qty";
    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.max = String(MAX_CHECKOUT_QUANTITY);
    input.step = "1";
    input.value = String(item.quantity);
    input.setAttribute("aria-label", `Quantity for ${product.name}`);
    input.addEventListener("change", () => {
      const nextQuantity = Number(input.value);
      if (!Number.isSafeInteger(nextQuantity) || nextQuantity < 1 || nextQuantity > MAX_CHECKOUT_QUANTITY) {
        input.value = String(item.quantity);
        notice.textContent = `Quantity must be between 1 and ${MAX_CHECKOUT_QUANTITY}.`;
        return;
      }
      item.quantity = nextQuantity;
      session.items = checkoutItems.map(entry => ({ id: entry.id, quantity: entry.quantity }));
      saveJson(CHECKOUT_SESSION_KEY, session);
      notice.textContent = "";
      updateTotals();
    });
    quantity.append(input);
    details.append(name, unitPrice, quantity);
    const lineTotal = document.createElement("strong");
    lineTotal.className = "checkout-line-total";
    lineTotal.textContent = formatPrice(product.price * item.quantity);
    row.append(image, details, lineTotal);
    itemsContainer.append(row);
  });
}

function updateTotals() {
  const amount = totals();
  document.querySelector("#checkout-subtotal").textContent = formatPrice(amount.subtotal);
  document.querySelector("#checkout-shipping").textContent = amount.shipping ? formatPrice(amount.shipping) : "FREE";
  document.querySelector("#checkout-total").textContent = formatPrice(amount.total);
  itemsContainer.querySelectorAll(".checkout-item").forEach((row, index) => {
    row.querySelector(".checkout-line-total").textContent =
      formatPrice(catalog.get(checkoutItems[index].id).price * checkoutItems[index].quantity);
  });
}

function populateCustomer() {
  const accounts = readJson(ACCOUNTS_STORAGE_KEY, []);
  const signedInEmail = readJson(CURRENT_ACCOUNT_KEY, "");
  const user = Array.isArray(accounts) ? accounts.find(account => account && account.email === signedInEmail) : null;
  if (!user) return;

  const profile = user.profile || {};
  document.querySelector("#customer-name").value = profile.name || "";
  document.querySelector("#customer-email").value = user.email;
  document.querySelector("#customer-phone").value = profile.phone || "";
  document.querySelector("#customer-address").value = profile.address || "";
}

function getOrders() {
  const orders = readJson(ORDER_STORAGE_KEY, []);
  if (!Array.isArray(orders)) throw new Error("Saved demo orders are invalid. Clear the demo order storage and retry.");
  return orders;
}

function finishWithExistingOrder() {
  const existingOrder = getOrders().find(order => order && order.checkoutSessionId === session.id);
  if (existingOrder) {
    window.location.replace(`order-confirmation.html?id=${encodeURIComponent(existingOrder.orderId)}`);
    return true;
  }
  return false;
}

function persistCustomerProfile(email, customer) {
  const accounts = readJson(ACCOUNTS_STORAGE_KEY, []);
  const signedInEmail = readJson(CURRENT_ACCOUNT_KEY, "");
  if (!Array.isArray(accounts) || !signedInEmail || signedInEmail !== email) return;
  const account = accounts.find(entry => entry && entry.email === signedInEmail);
  if (!account) return;
  account.profile = { name: customer.name, phone: customer.phone, address: customer.address };
  saveJson(ACCOUNTS_STORAGE_KEY, accounts);
}

function removePurchasedCartItems(items) {
  const currentCart = readJson(CART_STORAGE_KEY, []);
  if (!Array.isArray(currentCart)) return;
  const remaining = currentCart.map(entry => {
    const purchased = items.find(item => item.id === entry.id);
    return purchased ? { ...entry, quantity: entry.quantity - purchased.quantity } : entry;
  }).filter(entry => Number.isInteger(entry.quantity) && entry.quantity > 0);
  saveJson(CART_STORAGE_KEY, remaining);
}

function createUniqueOrderId(orders) {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  let orderId;
  do {
    orderId = `BEAST-${date}-${crypto.randomUUID().toUpperCase()}`;
  } while (orders.some(order => order && order.orderId === orderId));
  return orderId;
}

async function createOrder(payment, customer, method, amount) {
  const orders = getOrders();
  const existing = orders.find(order => order && order.checkoutSessionId === session.id);
  if (existing) return existing;
  const accountEmail = readJson(CURRENT_ACCOUNT_KEY, "") || null;
  const items = checkoutItems.map(item => {
    const product = catalog.get(item.id);
    return {
      id: product.id,
      name: product.name,
      image: product.image,
      quantity: item.quantity,
      unitPrice: product.price,
      lineTotal: product.price * item.quantity
    };
  });
  const remoteOrder = await saveOrderToSupabase({
    checkoutSessionId: session.id,
    accountEmail,
    customer,
    items: checkoutItems.map(item => ({ id: item.id, quantity: item.quantity })),
    paymentMethod: method
  });
  const order = remoteOrder || {
    orderId: createUniqueOrderId(orders),
    checkoutSessionId: session.id,
    accountEmail,
    customerEmail: customer.email,
    customer,
    items,
    subtotal: amount.subtotal,
    shipping: amount.shipping,
    total: amount.total,
    paymentMethod: method,
    paymentStatus: payment.status,
    paymentMessage: payment.message,
    orderDate: new Date().toISOString()
  };
  orders.unshift(order);
  saveJson(ORDER_STORAGE_KEY, orders);
  return order;
}

async function saveOrderToSupabase(order) {
  const configResponse = await fetch("/api/config");
  if (!configResponse.ok) throw new Error("Could not check Supabase order storage configuration.");
  const config = await configResponse.json();
  if (typeof config.supabaseEnabled !== "boolean") {
    throw new Error("The server returned an invalid Supabase configuration response.");
  }
  if (!config.supabaseEnabled) return null;

  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(order)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not save your order to Supabase.");
  return result;
}

function showInvalidCheckout(message) {
  form.hidden = true;
  document.querySelector(".checkout-summary").hidden = true;
  notice.textContent = message;
  notice.classList.add("checkout-invalid");
  const link = document.createElement("a");
  link.className = "button button-primary";
  link.href = "shop.html";
  link.textContent = "Return to the shop";
  notice.append(link);
}

form.addEventListener("change", event => {
  if (event.target.name === "payment-method") {
    document.querySelector("#demo-card-note").hidden = event.target.value !== "card";
  }
});

form.addEventListener("submit", async event => {
  event.preventDefault();
  notice.textContent = "";
  failurePanel.hidden = true;
  if (!form.reportValidity()) {
    notice.textContent = "Complete the required customer fields and check your email address.";
    return;
  }

  const customer = {
    name: document.querySelector("#customer-name").value.trim(),
    email: document.querySelector("#customer-email").value.trim().toLowerCase(),
    phone: document.querySelector("#customer-phone").value.trim(),
    address: document.querySelector("#customer-address").value.trim()
  };
  if (customer.name.length < 2 || customer.address.length < 8) {
    notice.textContent = "Enter a full name and a complete delivery address.";
    return;
  }

  try {
    if (finishWithExistingOrder()) return;
    const selectedMethod = form.querySelector('input[name="payment-method"]:checked').value;
    const amount = totals();
    payButton.disabled = true;
    payButton.hidden = true;
    processing.hidden = false;
    const payment = await window.BEAST_DEMO_PAYMENT_PROVIDER.processPayment({
      method: selectedMethod,
      simulateFailure: document.querySelector("#simulate-failure").checked
    });
    processing.hidden = true;
    if (!payment.success) {
      failurePanel.hidden = false;
      document.querySelector("#retry-payment").focus();
      return;
    }

    persistCustomerProfile(customer.email, customer);
    const order = await createOrder(payment, customer, selectedMethod, amount);
    if (session.mode === "cart") removePurchasedCartItems(checkoutItems);
    if (readJson(CHECKOUT_SESSION_KEY, null)?.id === session.id) localStorage.removeItem(CHECKOUT_SESSION_KEY);
    window.location.replace(`order-confirmation.html?id=${encodeURIComponent(order.orderId)}`);
  } catch (error) {
    processing.hidden = true;
    payButton.disabled = false;
    payButton.hidden = false;
    notice.textContent = error.message || "The demo payment could not be completed. Please try again.";
  }
});

document.querySelector("#retry-payment").addEventListener("click", () => form.requestSubmit());
document.querySelector("#cancel-payment").addEventListener("click", () => {
  if (readJson(CHECKOUT_SESSION_KEY, null)?.id === session.id) localStorage.removeItem(CHECKOUT_SESSION_KEY);
  window.location.assign(session.mode === "cart" ? "shop.html" : "index.html");
});

try {
  if (sessionError) throw sessionError;
  if (!catalog.size) throw new Error("The product catalog could not be loaded. Return to the shop and try again.");
  checkoutItems = validateSession(session);
  if (finishWithExistingOrder()) {
    form.hidden = true;
  } else {
    populateCustomer();
    renderItems();
    updateTotals();
  }
} catch (error) {
  showInvalidCheckout(error.message);
}
})();
