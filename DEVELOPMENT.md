# Buffet floor frontend

Use Node 24. From the web branch run `npm ci`, then `npm run dev`. Open the displayed local address. Use /dashboard on desktop or /handy on a phone-sized viewport. Open both under the same origin and browser profile to exercise cross-tab updates. Sign in separately in each tab.

## Demo accounts
Use password `demo1234` with staff, admin, or dev. The dev account is an administrator with access to /developer/simulation. Mock account IDs live in browser storage; passwords are never persisted there. This demo is for synthetic data. Anyone with browser access can edit its state.

## Implementation and files
- index.html, package.json, package-lock.json, tsconfig.json, tailwind.config.js, postcss.config.js — entry, dependency pins and build configuration.
- src/main.tsx, src/layouts/Screen.tsx, src/auth/Login.tsx — routing, shell, navigation, role checks and login.
- src/model.ts — typed records, fixtures, independent seat timers, absence transitions, lamp outputs and simulated faults.
- src/store.ts, src/services/storage.ts — shared writes, Web Locks when available, storage events and subscriptions.
- src/pages/Floor.tsx, src/components/TableTile.tsx, src/pages/Detail.tsx — floor plan, interactive tables, full-page details and native confirmation dialog.
- src/pages/Operations.tsx, src/tools.tsx, src/simulation/Simulation.tsx — notifications, history, settings, administrative editors and developer controls.
- src/format.ts, src/style.css — Japanese display formatting and responsive design rules.
- tests/model.test.mjs, tests/browser.py — timing and browser acceptance checks.
- screenshots/ — desktop, tablet, phone, login, details, confirmation, history, notifications, settings, cameras and simulation.
- DEVELOPMENT.md and .gitignore — development guide and generated file exclusions.

## Verification
Run `npm test` and `npm run build`. Three automated model cases passed. They cover interrupted detection, separate seat timers, the three timing thresholds, customer return, manual release, camera outage, lamp override and failed lamp acknowledgments.

Browser checks passed in headless Chromium at widths 320, 390, 768, 1024 and 1280 pixels. They exercised login, logout, unauthorized routes, full-screen navigation, cancellation, manual confirmation, cross-tab updates and notification navigation. For reproduction, start Vite on port 5173, install Python Playwright and its Chromium browser in a test environment, then run `python tests/browser.py` from the project root. CHROMIUM_PATH optionally selects a local Chromium executable.

## Limits and backend integration
The floor starts with twelve two-seat tables. A pending green table displays a detection label and is excluded from assignable counts. Recovery from a detection outage starts a fresh observation window. Hardware acknowledgments, camera communication times, and faults are simulated. Mock state persists per browser origin. The simulator advances a shared clock, including all tables. Browser storage is finite. Background timer throttling can delay rendering. Without Web Locks, simultaneous writes may race. Native device and Safari tests remain outstanding.

For a backend, replace the storage service and synchronous store snapshot with a cached floor snapshot loaded from an authenticated API. Send table actions with an operation ID and expected revision. Validate roles and atomically update table state, history and notification records on the server. Stream versioned changes to both UIs over SSE or WebSocket; reload a snapshot after gaps or reconnection. Ingest camera samples and lamp acknowledgments independently, using server timestamps and device identity. Persist requested and reported lamp states separately.

For future Apache hosting, serve the contents of dist/ over HTTPS and configure SPA fallback to index.html for application routes. Serve assets and API routes normally. The current build assumes the origin root. A subdirectory deployment needs coordinated Vite base and router basename settings.
