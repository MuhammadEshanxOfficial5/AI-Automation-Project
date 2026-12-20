# Legacy PayPal API

The storefront checkout has been switched to the local demo-only payment workflow documented in [DEMO_CHECKOUT.md](./DEMO_CHECKOUT.md). It does not call PayPal and does not require credentials, merchant accounts, or a third-party payment service.

The `server.js` PayPal API and its related callback pages remain in the project for compatibility with the earlier prototype, but they are not used by the storefront's cart, Buy Now, or demo payment flow. Do not configure live credentials for local demo testing.
