"use strict";

const accountStorageKey = "beast-e5-demo-accounts-v1";
const currentAccountKey = "beast-e5-demo-current-account-v1";
const ordersStorageKey = "beast-e5-demo-orders-v1";
const accountMessage = document.querySelector("#account-page-message");

function readAccountData(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch (error) {
    throw new Error("Could not read saved demo account data from this browser.");
  }
}

function requireCurrentAccount() {
  const email = readAccountData(currentAccountKey, "");
  const accounts = readAccountData(accountStorageKey, []);
  const account = Array.isArray(accounts) ? accounts.find(entry => entry && entry.email === email) : null;
  if (!account) {
    window.location.replace("index.html");
    throw new Error("Please sign in to view your account.");
  }
  return { account, accounts };
}

function renderOrders(email) {
  const list = document.querySelector("#account-orders-list");
  const orders = readAccountData(ordersStorageKey, []);
  if (!Array.isArray(orders)) throw new Error("Saved demo orders are invalid.");
  const matching = orders.filter(order => order && order.accountEmail === email).sort((a, b) =>
    new Date(b.orderDate) - new Date(a.orderDate)
  );
  if (matching.length === 0) {
    const empty = document.createElement("p");
    empty.className = "account-empty-orders";
    empty.textContent = "No demo orders yet. Your completed orders will appear here.";
    list.replaceChildren(empty);
    return;
  }

  list.replaceChildren();
  matching.forEach(order => {
    const card = document.createElement("article");
    card.className = "account-order-card";
    const details = document.createElement("div");
    const id = document.createElement("strong");
    id.textContent = order.orderId;
    const date = document.createElement("small");
    date.textContent = new Date(order.orderDate).toLocaleString();
    const status = document.createElement("span");
    status.className = "order-status";
    status.textContent = order.paymentStatus.replaceAll("_", " ");
    details.append(id, date, status);
    const total = document.createElement("strong");
    total.className = "account-order-total";
    total.textContent = `$${order.total.toFixed(2)}`;
    const link = document.createElement("a");
    link.className = "button button-secondary";
    link.href = `order-confirmation.html?id=${encodeURIComponent(order.orderId)}`;
    link.textContent = "View details";
    card.append(details, total, link);
    list.append(card);
  });
}

try {
  const { account, accounts } = requireCurrentAccount();
  document.querySelector("#profile-email").value = account.email;
  document.querySelector("#profile-name").value = account.profile?.name || "";
  document.querySelector("#profile-phone").value = account.profile?.phone || "";
  document.querySelector("#profile-address").value = account.profile?.address || "";
  renderOrders(account.email);

  document.querySelector("#profile-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = document.querySelector("#profile-name").value.trim();
    const phone = document.querySelector("#profile-phone").value.trim();
    const address = document.querySelector("#profile-address").value.trim();
    if (name.length > 80 || phone.length > 30 || address.length > 160) {
      accountMessage.textContent = "Please check the profile field lengths and try again.";
      return;
    }
    account.profile = { name, phone, address };
    try {
      localStorage.setItem(accountStorageKey, JSON.stringify(accounts));
      accountMessage.textContent = "Demo profile saved in this browser.";
    } catch (error) {
      accountMessage.textContent = "Could not save your profile. Check browser storage and try again.";
    }
  });
  document.querySelector("#logout-button").addEventListener("click", () => {
    localStorage.removeItem(currentAccountKey);
    window.location.assign("index.html");
  });
} catch (error) {
  if (accountMessage) accountMessage.textContent = error.message;
}
