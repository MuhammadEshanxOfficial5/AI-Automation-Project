"use strict";

const ordersStorageKey = "beast-e5-demo-orders-v1";
const orderId = new URLSearchParams(window.location.search).get("id");
const orderTitle = document.querySelector("#order-title");
const orderDetails = document.querySelector("#order-details");
const orderNotice = document.querySelector("#order-demo-notice");

function textElement(tag, className, value) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = value;
  return element;
}

function money(value) {
  return `$${Number(value).toFixed(2)}`;
}

try {
  const stored = localStorage.getItem(ordersStorageKey);
  const orders = stored ? JSON.parse(stored) : [];
  const order = Array.isArray(orders) ? orders.find(entry => entry && entry.orderId === orderId) : null;
  if (!order) throw new Error("We couldn't find that demo order. Open My Orders to select a saved order.");

  orderTitle.textContent = "Order confirmed";
  const meta = document.createElement("div");
  meta.className = "order-meta";
  meta.append(
    textElement("span", "", `Order ID: ${order.orderId}`),
    textElement("span", "", `Placed: ${new Date(order.orderDate).toLocaleString()}`),
    textElement("span", "", `Payment status: ${order.paymentStatus.replaceAll("_", " ")}`)
  );
  const customer = document.createElement("section");
  customer.className = "order-customer";
  customer.append(
    textElement("h2", "", "Customer"),
    textElement("p", "", order.customer.name),
    textElement("p", "", order.customer.email),
    ...(order.customer.phone ? [textElement("p", "", order.customer.phone)] : []),
    textElement("p", "", order.customer.address)
  );
  const items = document.createElement("section");
  items.className = "order-items";
  items.append(textElement("h2", "", "Items ordered"));
  order.items.forEach(item => {
    const row = document.createElement("div");
    row.className = "order-item";
    row.append(
      textElement("span", "", `${item.name} × ${item.quantity}`),
      textElement("strong", "", money(item.lineTotal))
    );
    items.append(row);
  });
  const totals = document.createElement("div");
  totals.className = "order-total-list";
  totals.append(
    textElement("span", "", `Subtotal: ${money(order.subtotal)}`),
    textElement("span", "", `Shipping: ${order.shipping ? money(order.shipping) : "FREE"}`),
    textElement("strong", "", `Total: ${money(order.total)}`),
    textElement("span", "", `Payment method: ${({ card: "Demo Card Payment", wallet: "Demo Wallet Payment", cod: "Cash on Delivery (simulated)" })[order.paymentMethod] || "Demo method"}`)
  );
  orderDetails.replaceChildren(meta, customer, items, totals);
  if (!order.accountEmail) document.querySelector("#orders-link").hidden = true;
  if (order.paymentMethod === "cod") {
    orderNotice.textContent = "DEMO TRANSACTION ONLY. Cash on Delivery is simulated; no real collection is scheduled.";
  }
} catch (error) {
  orderTitle.textContent = "Order unavailable";
  orderNotice.textContent = error.message;
  orderDetails.replaceChildren();
  document.querySelector(".order-success-mark").hidden = true;
  document.querySelector("#orders-link").hidden = true;
}
