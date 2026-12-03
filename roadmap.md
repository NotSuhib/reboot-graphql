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
- [x] Step 0.1 — Project skeleton + local static server *(deps: none)* — first served page happens in Step 1.1
- [x] Step 0.2 — Explore the API by hand: signin with curl, decode the JWT, run queries in GraphiQL, note the real data shape (XP, audits, paths) *(deps: none)*

**By the end you should be able to explain:** why ES modules need an HTTP server; what's inside a JWT (header.payload.signature) and why decoding ≠ verifying; how GraphQL differs from REST (one endpoint, the client picks fields).

### Milestone 1 — Authentication (Day 1–2, ~4h)
- [ ] Step 1.1 — Login view: accessible form (identifier + password), error area *(deps: 0.1)*
- [ ] Step 1.2 — `signin()`: Basic auth header, base64, `fetch`, handling 200 vs 401/403 vs network failure *(deps: 0.2, 1.1)*
- [ ] Step 1.3 — Session: store the token, decode the JWT for the user id, logout, switch views on load *(deps: 1.2)*

**By the end you should be able to explain:** authentication vs authorization; Basic vs Bearer; how `async/await` and Promises work with `fetch`; why `fetch` doesn't reject on 401; localStorage vs sessionStorage vs in-memory tradeoffs.

### Milestone 2 — GraphQL data layer (Day 2–3, ~5h)
- [ ] Step 2.1 — `gql(query, variables)`: one request function, HTTP errors vs GraphQL `errors[]`, expired token → logout *(deps: 1.3)*
- [ ] Step 2.2 — Write the queries: normal, nested and with arguments/variables (all three are required) *(deps: 2.1, 0.2)*
- [ ] Step 2.3 — `transform.js` pure functions + `node --test` checks *(deps: 2.2)*

**By the end you should be able to explain:** query vs variables; Hasura `where`/`order_by`/`_aggregate`; nested selection = relationship joins; why HTTP 200 can still contain errors; why pure functions are easy to test.

### Milestone 3 — Profile UI (Day 3, ~4h)
- [ ] Step 3.1 — Info sections: identity, total XP, audit ratio, plus one more (recent projects/skills) *(deps: 2.3)*
- [ ] Step 3.2 — Loading, empty and error states; safe rendering (`textContent`, not `innerHTML`) *(deps: 3.1)*

**By the end you should be able to explain:** DOM creation vs innerHTML and the XSS risk; parallel requests with `Promise.all`; the four UI states (loading/empty/error/success).

### Milestone 4 — SVG statistics (Day 4, ~5h)
- [ ] Step 4.1 — SVG fundamentals: viewBox, coordinate system, `createElementNS`, scale functions *(deps: none, can run in parallel with M3)*
- [ ] Step 4.2 — Graph 1: XP over time (cumulative line/area) *(deps: 4.1, 2.3)*
- [ ] Step 4.3 — Graph 2: XP by project (bar) or audit ratio (donut) *(deps: 4.1, 2.3)*
- [ ] Step 4.4 — Interactivity: hover tooltips, accessible titles; optional animation *(deps: 4.2, 4.3)*

**By the end you should be able to explain:** how viewBox makes SVG responsive; mapping data to pixels (linear scale); path `d` commands (M, L, A); why SVG needs a namespace in JS.

### Milestone 5 — Polish & ship (Day 5, ~4h)
- [ ] Step 5.1 — UI/UX pass: layout, responsive, contrast, keyboard, focus *(deps: M3, M4)*
- [ ] Step 5.2 — Hosting decision + deploy *(deps: 5.1)*
- [ ] Step 5.3 — Audit run-through: every requirement checked by hand *(deps: 5.2)*

**By the end you should be able to explain:** how static hosting works; why relative paths matter on GitHub Pages; CORS and why it affects a browser but not curl.

## Testing strategy
- **Pure logic** (`transform.js`, scale functions): small `node --test` files. Node is a dev-only tool, nothing ships to the browser. This is the only automated testing; it covers the math the charts rely on.
- **Integration** (auth, GraphQL, DOM): a manual checklist in the README, run before every deploy: login with username, login with email, wrong password, logout, refresh while logged in, expired/garbage token in storage.
- **Skipped on purpose:** browser E2E tools (Playwright/Cypress). They make sense once a UI has many flows or several contributors; here, a 6-item manual checklist is faster.

## Deployment strategy
- No build step: the repo *is* the deployable artifact.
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
