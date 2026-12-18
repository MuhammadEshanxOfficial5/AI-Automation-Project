"use strict";

const title = document.querySelector("#checkout-title");
const message = document.querySelector("#checkout-message");
const returnLink = document.querySelector("#checkout-return");
const orderId = new URLSearchParams(window.location.search).get("token");
const checkoutApiBaseUrl = (() => {
  if (typeof window.BEAST_E5_CHECKOUT_API_BASE_URL === "string") {
    return window.BEAST_E5_CHECKOUT_API_BASE_URL.replace(/\/$/, "");
  }
  if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
    return "http://127.0.0.1:3000";
  }
  return "";
})();

async function confirmPayment() {
  if (!orderId) throw new Error("PayPal did not return an order reference.");

  let response;
  try {
    response = await fetch(`${checkoutApiBaseUrl}/api/paypal/orders/${encodeURIComponent(orderId)}/capture`, {
      method: "POST"
    });
  } catch (error) {
    throw new Error("We couldn't reach the checkout service. Your payment status may still be processing; contact support before trying again.");
  }
  if (!(response.headers.get("content-type") || "").toLowerCase().includes("application/json")) {
    throw new Error(
      `The current web server does not provide the PayPal checkout API (HTTP ${response.status}). ` +
      'Run "npm.cmd start" in the project folder and return to http://localhost:3000.'
    );
  }
  let result;
  try {
    result = await response.json();
  } catch (error) {
    throw new Error("The checkout service returned an invalid response. Contact support before trying again.");
  }
  if (!response.ok) throw new Error(result.error || "We couldn't confirm your PayPal payment.");
  if (result.status !== "COMPLETED") throw new Error("PayPal has not completed this payment.");

  try {
    localStorage.removeItem("beast-e5-cart-v1");
  } catch (error) {
    console.warn("Payment was confirmed, but the saved cart could not be cleared.", error);
  }

  title.textContent = "Payment confirmed";
  message.textContent = `Your PayPal payment is complete. Order reference: ${result.orderId}.`;
  returnLink.hidden = false;
}

confirmPayment().catch(error => {
  console.error("Could not confirm PayPal payment.", error);
  title.textContent = "Payment confirmation unavailable";
  message.textContent = error.message;
  returnLink.hidden = false;
});
