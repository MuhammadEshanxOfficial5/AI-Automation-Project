"use strict";

(function () {
  const methods = new Set(["card", "wallet", "cod"]);

  async function processPayment({ method, simulateFailure }) {
    if (!methods.has(method)) throw new Error("Choose a valid demo payment method.");
    await new Promise(resolve => window.setTimeout(resolve, 1100));
    if (simulateFailure) {
      return { success: false, status: "DEMO_FAILED", message: "The simulated payment was declined." };
    }

    const status = method === "cod"
      ? "DEMO_COD_PENDING"
      : "DEMO_APPROVED";
    return { success: true, status, message: "Demo payment simulation completed. No funds were transferred." };
  }

  window.BEAST_DEMO_PAYMENT_PROVIDER = Object.freeze({ processPayment });
})();
