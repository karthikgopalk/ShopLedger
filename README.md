# ShopLedger

Node.js and Express point-of-sale app for inventory, billing, orders, and customer Khata balances.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `data/db.example.json` to `data/db.json` for a fresh local database.
3. Set `ADMIN_KEY` to a private value before exposing the app.
4. Start the app with `npm start`; it listens on port 3000 by default. Set `PORT` to use another port.

The live `data/db.json` file is ignored by Git because it contains customer and transaction data. Keep local credentials in an untracked `.env` file or your environment; this app does not load `.env` automatically.

## Tests

Run the regression suite with `npm test` (Node's built-in test runner).

## Regression evidence

The tests cover inventory availability and cancellation, invoice totals across GST slabs and coupon cases, order date sorting and filtering, and customer settlement validation. See [the task evidence map](docs/task-evidence.md) for the relevant test files and behaviors.
