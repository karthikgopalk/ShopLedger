# ShopLedger Evidence Pack

**Prepared:** 2026-12-05  
**Scope:** Repository structure and automated checks in this checkout.

## Project evidence

- The project is a Node.js/Express point-of-sale app. The entry point is `server.js`; HTTP routes are in `routes/`; business logic is in `lib/`; and the browser UI is in `public/`.
- The package manifest identifies Express as the web framework and defines `npm start` as `node server.js`.
- The repository includes three test files using Node's built-in `node:test`: `test/inventory.test.js`, `test/invoice.test.js`, and `test/orders-ledger.test.js`.
- `data/db.json` is present locally and ignored by Git. It was not used or modified for this evidence pack.

## Verification evidence

Command run from the repository root:

```text
node --test
```

Result: **18 tests passed, 0 failed** (Node TAP output; exit code 0). Coverage represented by the current tests includes inventory availability and cancellation/restoration, invoice tax and coupon totals, order date sorting/filtering, and ledger settlement validation.

## Repository guidance discrepancy

The checked-in `AGENTS.md` says there is no test directory and describes `npm test` as the only test command. The checkout contains the three test files above, and `README.md` documents `node --test`. The package's `npm test` script remains a placeholder that exits with an error. Use `node --test` for the evidence reported here.

## Limits

This pack records a local automated test run and repository inspection. It does not claim that the server was started, that browser flows or live API routes were manually exercised, or that production data/configuration was validated.
