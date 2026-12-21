# BEAST demo checkout

This educational checkout runs locally. It uses browser `localStorage` for demo accounts, profile details, and the cart. Orders are stored locally unless Supabase is configured; when configured, the server writes demo orders to Supabase and keeps a local copy for the existing order-history pages. The mock provider simulates success or failure in the browser; it never sends payment or customer data to a payment provider.

## Start the storefront

Requirements: Node.js 22.9 or newer.

From this directory, run:

```powershell
npm.cmd start
```

Open [http://localhost:3000](http://localhost:3000). No `.env` file or PayPal credentials are needed for local-only use. Use the same `localhost:3000` origin for consistent browser storage. Stop the server with Ctrl+C.

## Optional Supabase order storage

1. In the Supabase dashboard, open **SQL Editor** and run [the orders migration](./supabase/migrations/20261221000000_create_orders.sql).
2. Copy `.env.example` to `.env` and set `SUPABASE_URL` plus `SUPABASE_SERVICE_ROLE_KEY` from the project's API settings. Keep the service-role key only in this server-side `.env`; never put it in browser code or commit it.
3. Restart the storefront. Orders made after setup are stored in the `public.orders` table. Without both settings, checkout continues in local-only mode; if Supabase is configured but unavailable, checkout displays an error instead of silently treating the save as successful.

The migration enables row-level security and grants table access only to the backend's service role. This project still uses simulated payments and browser-local demo accounts; the Supabase orders are not authenticated, paid, or suitable as a production fulfillment record. Use fictional customer details.

## Demo accounts

- `customer@beast.demo` / `BeastDemo123!`
- `gamer@beast.demo` / `GamerDemo123!`

Use the Log in / Sign up controls in the storefront header, or open [login.html](./login.html) and [register.html](./register.html). Additional accounts can be registered locally. Passwords are hashed in browser storage, but this is not production-grade authentication. Do not use real passwords or real personal/payment information. Use fictional names, emails, phone numbers, and addresses only.

## Test checkout and payment

1. Add products to the cart and choose **Continue to checkout**, or select **Buy now** on a product to create a separate one-product checkout without changing the saved cart.
2. Provide fictional customer details. Phone number is optional; full name, email, and delivery address are required.
3. Choose **Demo Card Payment**, **Demo Wallet Payment**, or simulated **Cash on Delivery**. The card reference displayed on the page is fictional and display-only; no card fields are collected.
4. To test success, leave **Simulate a declined payment** unchecked and place the demo order. The order confirmation includes a unique order ID, itemized totals, date, and demo status. Signed-in customers can view it under **My account → My orders**.
5. To test failure, check **Simulate a declined payment** before submitting. No order is saved. Uncheck the option and choose **Retry payment**, or cancel and return to shopping.
6. To test customer accounts, sign in with either seeded account, complete a **Buy now** checkout, open **My account**, and log out/in again to verify its saved order.
7. An empty cart cannot start checkout. Direct or expired checkout links show an error and a link back to the shop.

Shipping is `$9.99` below `$150` and free at or above `$150`, matching the storefront's free-delivery threshold. Tax is not calculated. Cart orders remove only the purchased quantities after success; Buy Now never alters the existing cart.

## Local-demo limitations

- This is a mock flow: success, failure, and Cash on Delivery are simulated. No real payment is processed, collected, authorized, or scheduled.
- All data is local to one browser profile and can be edited or deleted by that browser's user. It is not secure storage, account recovery, authentication, fulfillment, or a production order system.
- The project retains an unused legacy PayPal API for compatibility. The storefront does not invoke it; don't add real credentials for this demo.

Run the existing automated tests with:

```powershell
npm.cmd test
```
