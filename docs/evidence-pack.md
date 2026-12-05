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
npm test
```

Result: **15 tests passed, 0 failed** (exit code 0). The script uses Node's built-in `node:test` runner. See [the task evidence map](task-evidence.md) for behavior-to-test references.

## Test command

The checked-in `AGENTS.md` and README now describe the test suite consistently. The package's `npm test` command runs `node --test`.

## Limits

This pack records a local automated test run and repository inspection. It does not claim that the server was started, that browser flows or live API routes were manually exercised, or that production data/configuration was validated.
