# PayPal Checkout setup

The storefront uses PayPal Checkout with a Node.js server. PayPal credentials stay on the server; never add them to browser JavaScript or commit `.env`.

## Test with PayPal Sandbox

1. Create a REST app in the [PayPal Developer Dashboard](https://developer.paypal.com/dashboard/applications/sandbox).
2. In PowerShell, copy `.env.example` to `.env` with `Copy-Item .env.example .env`. Set `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` to that sandbox app's credentials. Keep `PAYPAL_ENV=sandbox`.
3. Run `npm.cmd start` from this project directory, then open `http://localhost:3000`. Do not use the VS Code Live Server port (usually `5500`); it serves static files and does not provide the PayPal API.
4. Add a product, choose **Buy now**, then **Continue to checkout**. Approve the payment using a PayPal Sandbox personal test account.

The server validates product IDs and quantities and calculates prices from its own catalog. Checkout currently charges the displayed product subtotal in USD; shipping and tax calculation have not been configured.

## Go live

Use live app credentials only after sandbox testing. Set `PAYPAL_ENV=live`, use the live client ID and secret, and set `SITE_BASE_URL` to the site's HTTPS origin. `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` are required; `PAYPAL_ENV` defaults to `sandbox`, and `SITE_BASE_URL`, `PORT`, and `HOST` have local defaults. Deploy the Node server with the credentials set as environment secrets. Do not commit the real `.env` file.
