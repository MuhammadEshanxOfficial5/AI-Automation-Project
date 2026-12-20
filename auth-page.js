"use strict";

(function () {
  const form = document.querySelector("#auth-page-form");
  const message = document.querySelector("#auth-page-message");
  const mode = document.body.dataset.authMode;
  const accountsKey = "beast-e5-demo-accounts-v1";
  const currentAccountKey = "beast-e5-demo-current-account-v1";

  form.addEventListener("submit", async event => {
    event.preventDefault();
    message.textContent = "";
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim().toLowerCase();
    const password = String(data.get("password") || "");
    try {
      const accounts = JSON.parse(localStorage.getItem(accountsKey) || "[]");
      if (!Array.isArray(accounts)) throw new Error("Saved demo accounts are invalid.");
      const hash = await passwordHash(email, password);
      const existing = accounts.find(account => account && account.email === email);
      if (mode === "register") {
        if (existing) throw new Error("An account with this email already exists. Sign in instead.");
        const account = {
          email,
          passwordHash: hash,
          profile: { name: String(data.get("name") || "").trim() }
        };
        accounts.push(account);
        localStorage.setItem(accountsKey, JSON.stringify(accounts));
        localStorage.setItem(currentAccountKey, JSON.stringify(email));
      } else {
        if (!existing || existing.passwordHash !== hash) throw new Error("Email or password is incorrect.");
        localStorage.setItem(currentAccountKey, JSON.stringify(email));
      }
      window.location.assign("account.html");
    } catch (error) {
      message.textContent = error.message || "Could not save your demo account. Check browser storage and try again.";
    }
  });
})();
