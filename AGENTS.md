# Repository Guidelines

## Project Structure & Module Organization

This repository is a Node.js/Express point-of-sale app. `server.js` starts the app; `routes/` contains API routers; `lib/` holds order, inventory, pricing, tax, ledger, invoice, report, date, coupon, and storage logic. `public/` contains the browser UI and assets. `config.js` holds shop and application settings, while `data/db.json` is the local JSON database. `docs/architecture.svg` diagrams the current architecture. No test directory is present.

## Build, Test, and Development Commands

- `npm install` installs dependencies recorded by `package.json` and `package-lock.json`.
- `npm start` runs the Express server on port 3000 by default; set `PORT` to choose another port.
- `npm test` is currently a placeholder that exits with an error; there is no configured test suite.

Run the app locally at `http://localhost:3000`. Do not use production database contents for experiments; the app writes directly to `data/db.json`.

## Coding Style & Naming Conventions

Follow the existing CommonJS JavaScript style: two-space indentation, semicolons, single-quoted strings, and `var` declarations. Use lower-case, descriptive filenames (for example, `inventory.js`) and group HTTP handlers by resource in `routes/`. Keep business rules in `lib/` modules and route handlers focused on request parsing, response codes, and orchestration. No formatter or linter is configured.

## Testing Guidelines

There is no test framework or coverage requirement configured. For changes, manually exercise affected routes and browser flows, including invalid input and failure cases. Add tests only after selecting and configuring a project test framework; do not treat the current `npm test` placeholder as verification.

## Commits and Pull Requests

Git history is not available in this checkout, so no established commit convention could be confirmed. Use short imperative commit subjects, such as `Fix order cancellation stock release`. Pull requests should explain the user-visible change, list affected routes/modules, describe verification performed, and include screenshots for browser UI changes. Call out any changes to `data/db.json` or configuration explicitly.

## Security and Data Handling

Keep credentials and deployment-specific values out of source control. Treat `data/db.json` as live application data: avoid unrelated edits, preserve valid JSON, and review writes carefully. Validate request fields at route boundaries and keep inventory and ledger updates consistent when changing order behavior.
