# Task Evidence Map

This map points reviewers to regression evidence for the repository's core change areas. The tests use in-memory fixtures and do not read or modify `data/db.json`.

Run all checks with:

```sh
npm test
```

| Behavior demonstrated | Implementation | Regression evidence |
| --- | --- | --- |
| A sale can use the last sellable unit; wholesale reservations remain unavailable; cancellation restores committed stock once. | `lib/inventory.js`, `lib/orders.js` | `test/inventory.test.js` |
| Invoice totals use HSN-based 5%, 12%, and 18% rates, apply coupon discounts, and respect the SAVE10 cap. | `lib/tax.js`, `lib/pricing.js`, `lib/invoice.js` | `test/invoice.test.js` |
| Order history sorts and filters day-first dates using date-picker bounds; valid settlements update balances and invalid amounts leave the ledger unchanged. | `lib/dates.js`, `lib/orders.js`, `lib/ledger.js` | `test/orders-ledger.test.js` |

These tests demonstrate the listed behaviors at the business-logic level. They do not replace route-level or browser-flow checks.
