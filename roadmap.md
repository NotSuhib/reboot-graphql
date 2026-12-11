---
title: GraphQL Profile — Learning Roadmap
date: 2026-11-30
project: graphql-profile
---

# GraphQL Profile — Roadmap

## Rules

- Claude does not write or edit any file in this codebase unless I explicitly ask for that specific change. "Let's start M<n>" means plan and explain, not implement. Ask first.

## Assumptions (confirm in Step 0.2)

- DOMAIN = `learn.reboot01.com` ✅ confirmed in 0.2
- Vanilla JS only: no frameworks, no chart libraries, no build step
- Hosting decided in Step 5.2

## Core systems & data flow

    ┌────────────┐  POST /api/auth/signin           ┌──────────────┐
    │ Login form │ ── Authorization: Basic b64 ───▶ │  Auth server │
    └─────┬──────┘ ◀──────── JWT (string) ───────── └──────────────┘
          │ store token
          ▼
    ┌────────────┐  POST /api/graphql-engine/v1/graphql
    │  api.js    │ ── Authorization: Bearer <JWT> ─▶ ┌──────────────┐
    │ gql(q,vars)│ ◀──── { data, errors } ───────── │ Hasura/GQL   │
    └─────┬──────┘                                   └──────────────┘
          │ raw rows
          ▼
    ┌────────────┐  pure functions (testable, no DOM)
    │ transform  │  e.g. totalXP(), xpByMonth(), xpByProject()
    └─────┬──────┘
          ▼
    ┌────────────┐     ┌────────────┐
    │ profile UI │     │ charts.js  │  builds <svg> by hand
    └────────────┘     └────────────┘

Layers: **auth** (get/store/clear the token) → **api** (one function that sends GraphQL) → **transform** (shapes the data) → **view** (DOM + SVG). Each layer only talks to the one next to it.

## Folder structure

    graphql/
    ├── index.html          # one page: login view + profile view, toggled
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── config.js       # DOMAIN + endpoint URLs (single source of truth)
    │   ├── auth.js         # signin(), getToken(), logout(), decodeJWT()
    │   ├── api.js          # gql(query, variables)
    │   ├── queries.js      # GraphQL query strings
    │   ├── transform.js    # pure data shaping
    │   ├── charts.js       # SVG chart builders
    │   └── main.js         # entry: wires everything, view switching
    ├── tests/
    │   └── transform.test.js   # node --test (dev only, not shipped)
    ├── roadmap.md
    └── README.md

## Infrastructure & services

- **Local dev:** a static file server (`python3 -m http.server` or a tiny Go file server). ES modules don't load over `file://`.
- **External:** the school's signin endpoint + GraphQL endpoint (Hasura). No backend of our own.
- **Hosting:** a static host (GitHub Pages / Netlify / local), decided in Step 5.2.

## Milestones

### Milestone 0 — Setup & API exploration (Day 1, ~1.5h)

- [x] Step 0.1 — Project skeleton + local static server _(deps: none)_ — first served page happens in Step 1.1
- [x] Step 0.2 — Explore the API by hand: signin with curl, decode the JWT, run queries in GraphiQL, note the real data shape (XP, audits, paths) _(deps: none)_

**By the end you should be able to explain:** why ES modules need an HTTP server; what's inside a JWT (header.payload.signature) and why decoding ≠ verifying; how GraphQL differs from REST (one endpoint, the client picks fields).

### Milestone 1 — Authentication (Day 1–2, ~4h)

- [x] Step 1.1 — Login view: accessible form (identifier + password), error area _(deps: 0.1)_
- [x] Step 1.2 — `signin()`: Basic auth header, base64, `fetch`, handling 200 vs 401/403 vs network failure _(deps: 0.2, 1.1)_
- [x] Step 1.3 — Session: store the token, decode the JWT for the user id, logout, switch views on load _(deps: 1.2)_

**By the end you should be able to explain:** authentication vs authorization; Basic vs Bearer; how `async/await` and Promises work with `fetch`; why `fetch` doesn't reject on 401; localStorage vs sessionStorage vs in-memory tradeoffs.

### Milestone 2 — GraphQL data layer (Day 2–3, ~5h)

- [x] Step 2.1 — `gql(query, variables)`: one request function, HTTP errors vs GraphQL `errors[]`, expired token → logout _(deps: 1.3)_
- [x] Step 2.2 — Write the queries: normal, nested and with arguments/variables (all three are required) _(deps: 2.1, 0.2)_
- [x] Step 2.3 — `transform.js` pure functions + `node --test` checks _(deps: 2.2)_

**By the end you should be able to explain:** query vs variables; Hasura `where`/`order_by`/`_aggregate`; nested selection = relationship joins; why HTTP 200 can still contain errors; why pure functions are easy to test.

### Milestone 3 — Profile UI (Day 3, ~4h)

- [x] Step 3.1 — Info sections: identity, total XP, audit ratio, plus one more (recent projects/skills) _(deps: 2.3)_
- [x] Step 3.2 — Loading, empty and error states; safe rendering (`textContent`, not `innerHTML`) _(deps: 3.1)_

**By the end you should be able to explain:** DOM creation vs innerHTML and the XSS risk; parallel requests with `Promise.all`; the four UI states (loading/empty/error/success).

### Milestone 4 — SVG statistics (Day 4, ~5h)

- [ ] Step 4.1 — SVG fundamentals: viewBox, coordinate system, `createElementNS`, scale functions _(deps: none, can run in parallel with M3)_
- [ ] Step 4.2 — Graph 1: XP over time (cumulative line/area) _(deps: 4.1, 2.3)_
- [ ] Step 4.3 — Graph 2: XP by project (bar) or audit ratio (donut) _(deps: 4.1, 2.3)_
- [ ] Step 4.4 — Interactivity: hover tooltips, accessible titles; optional animation _(deps: 4.2, 4.3)_

**By the end you should be able to explain:** how viewBox makes SVG responsive; mapping data to pixels (linear scale); path `d` commands (M, L, A); why SVG needs a namespace in JS.

### Milestone 5 — Polish & ship (Day 5, ~4h)

- [ ] Step 5.1 — UI/UX pass: layout, responsive, contrast, keyboard, focus _(deps: M3, M4)_
- [ ] Step 5.2 — Hosting decision + deploy _(deps: 5.1)_
- [ ] Step 5.3 — Audit run-through: every requirement checked by hand _(deps: 5.2)_

**By the end you should be able to explain:** how static hosting works; why relative paths matter on GitHub Pages; CORS and why it affects a browser but not curl.

## Testing strategy

- **Pure logic** (`transform.js`, scale functions): small `node --test` files. Node is a dev-only tool, nothing ships to the browser. This is the only automated testing; it covers the math the charts rely on.
- **Integration** (auth, GraphQL, DOM): a manual checklist in the README, run before every deploy: login with username, login with email, wrong password, logout, refresh while logged in, expired/garbage token in storage.
- **Skipped on purpose:** browser E2E tools (Playwright/Cypress). They make sense once a UI has many flows or several contributors; here, a 6-item manual checklist is faster.

## Deployment strategy

- No build step: the repo _is_ the deployable artifact.
- Deploy target picked in 5.2 (GitHub Pages is the likely default: free, deploys on `git push`).
- No credentials are ever in the repo; the user types them at runtime.

## Future Impact flags

- ✅ (0.2) DOMAIN confirmed. Still keep it in one constant in `config.js`.
- ⚠️ (5.2) GitHub Pages serves from `/<repo-name>/`, so every path must be relative (`./js/main.js`, not `/js/main.js`). Write them that way from the start.

## Log

### 2026-12-03 — Milestone 0

**Done:** Milestone 0 complete. Full API notes in `API.md`.

**Findings**

- Signin: `POST /api/auth/signin` with Basic auth → JWT as a quoted string. GraphiQL: `https://learn.reboot01.com/graphiql/`.
- JWT: user id in `sub` (string) and `x-hasura-user-id`; lifetime 24h.
- XP = `transaction` where `type="xp"` and `event.path="/bahrain/bh-module"` → 610,275, matches the profile. No hard-coded eventId needed.
- Row permissions differ per table: `transaction`/`user` are filtered to me, `event_user` is not → always filter by `userId` (`query ($userId: Int!)`).
- Transaction types: xp, up, down, level, 16× skill_*. Official 01 docs are outdated; trust GraphiQL's Docs panel.
- `user.auditRatio` exists (= totalUp / totalDown); use it directly.

**Decisions**

- XP query uses the `event.path` filter (generic across cohorts).
- `event_user` + `$userId` is the "variables" example for Step 2.2.
- Graph 2 (Step 4.3) candidate: skills chart from `skill_*`.

**Concepts learned:** JWT decode ≠ verify; Basic vs Bearer; GraphQL vs REST; where/order_by/_aggregate; aliases; variables; nested relations; introspection; Hasura row permissions; HTTP 200 + `errors[]`.

**Next session:** start M1. In Step 1.1, first serve `index.html` with `python3 -m http.server` (module script, relative `./js/main.js`). Check `level`/`skill_*` amounts before M3.

### 2026-12-09 — Milestone 1

**Done:** Milestone 1 complete (Steps 1.1–1.3). Login form, `signin()`, session in `localStorage`, logout, view switching on load.

**Files**

- `index.html`: full document (doctype, head), login view + hidden profile view, `#login-error` with `role="alert"`, `#welcome` placeholder.
- `js/config.js`: `DOMAIN`, `SIGNIN_URL`.
- `js/auth.js`: `signin()`, `saveToken()`, `getToken()`, `getUserID()`, `decodeJWT()`, `logout()`.
- `js/main.js`: submit handler, logout button, `showView()`.

**Decisions**

- Token in `localStorage` (survives refresh and tab close; expires by `exp` anyway). `sessionStorage` is a one-word swap.
- `getToken()` returns a valid token or `null`, and clears garbage/expired tokens. `showView()` always asks it, so the stored token is the one source of truth for which view shows.
- `getUserID()` converts `sub` to a Number (GraphQL `$userId: Int!`).
- Credentials encoded as UTF-8 before `btoa`, so non-Latin-1 passwords don't throw.
- Submit button disabled while the request runs (no double submit). `form.reset()` after login clears the password from the page.

**Verified**

- Token logic run in Node with fake tokens: valid → user id `8792` as a number, UTF-8 payload decodes, garbage and expired tokens return `null` and are removed from storage.
- Browser checklist (login, refresh, logout, garbage token, expired token) run by hand.

**Bugs hit (lessons)**

- Leftover placeholder after `try/catch` overwrote every result message.
- A typo (`TextDeconder`) inside `try` was silently swallowed by `catch` → every token looked invalid. When something silently does nothing, `console.error` the caught error.
- Malformed tags are repaired by the browser, not rejected: `<!DOCTYPE <html>` → quirks mode; `<p id="welcome"</p>` → unclosed `<p>` that swallowed the logout button.
- Code pasted inside the submit handler instead of after it → nothing ran on page load.

**Concepts learned:** `async` ≠ goroutine (one JS thread; `await` pauses only that function); Promise ≈ one-value channel; `fetch` rejects only on network/CORS failure, never on 401/403; Basic auth = base64 (encoding, not encryption); base64url; JWT `exp` in seconds vs `Date.now()` in ms; decode ≠ verify; `preventDefault`; `FormData` reads by `name`; `textContent` vs `innerHTML`; `hidden`; `role="alert"`.

**Open**

- Wrong-password status (401 or 403) not recorded; both are handled.
- Manual test checklist belongs in `README.md` (Testing strategy) and isn't written yet.
- Milestone 1 not committed yet.

**Next session:** start M2, Step 2.1 `gql(query, variables)`: add `GRAPHQL_URL` to `config.js`, send `Authorization: Bearer <token>`, separate HTTP errors from GraphQL `errors[]`, and log out on an expired/rejected token.

### 2026-12-11 — Milestones 2 & 3

**Done:** M2 (Steps 2.1–2.3) and M3 (Steps 3.1–3.2). Profile shows login, user id, total XP (610,275, matches the platform), audit ratio and recent projects.

- `js/api.js`: `gql(query, variables)` separates network errors, HTTP errors and GraphQL `errors[]` (HTTP 200); `invalid-jwt` → logout.
- `js/config.js`: `GRAPHQL_URL`, `EVENT_PATH`.
- `js/queries.js`: `USER_QUERY` (normal), `XP_QUERY` (variables `$userId`/`$eventPath`, `where` + `order_by` arguments, nested `object { name type }`).
- `js/transform.js` + `tests/transform.test.js`: `totalXP`, `cumulativeXP`, `xpByProject`, `recentProjects`; `node --test` 4/4 pass.
- `index.html` + `js/main.js`: profile sections, both queries via `Promise.all`, loading/error/empty states in `#status` (`role="status"`), rendering with `textContent` only; rejected token sends the user back to the login form.
- Bugs hit: `reduce` used where `map` was needed (and `total` undeclared); `extenstions` typo silently disabled logout; `getUserID` passed without `()` so `userId` was dropped from the variables.

**Next session:** start M4, Step 4.1 SVG fundamentals.
