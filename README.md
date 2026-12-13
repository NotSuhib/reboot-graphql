# GraphQL Profile

A profile page for the reboot01 platform. You sign in with your platform account, and the page loads your data through the school's GraphQL API: your identity, total XP, audit ratio, recent projects, and two SVG charts drawn by hand.

Built with plain HTML, CSS and JavaScript (ES modules): no framework, no chart library, no build step.

**Live:** https://notsuhib.github.io/reboot-graphql/

## Features

- Sign in with username **or** email; clear errors for wrong credentials and network failures
- Session kept in `localStorage`; expired or invalid tokens send you back to the login page
- Profile: login, user id, total XP, audit ratio (done / received), recent projects
- Charts (SVG, built in `js/charts.js`):
  - **XP over time**: cumulative line and area, with a tooltip on every point
  - **Top 10 projects by XP**: horizontal bars, with a tooltip per row
- Loading, empty and error states; all user data rendered with `textContent` (no `innerHTML`)
- Dark theme, responsive layout, keyboard focus outlines

## File structure

```
graphql/
├── index.html            # one page: login view + profile view, toggled with `hidden`
├── css/
│   └── style.css         # mono dark theme, layout, chart colors
├── js/
│   ├── config.js         # domain + endpoint URLs
│   ├── auth.js           # signin, token storage, JWT decode, logout
│   ├── api.js            # gql(query, variables): one function for every GraphQL request
│   ├── queries.js        # GraphQL query strings
│   ├── transform.js      # pure data shaping (total XP, cumulative XP, XP by project)
│   ├── charts.js         # SVG helpers, scale function, the two charts
│   └── main.js           # entry point: wires the form, views and rendering
├── tests/
│   ├── transform.test.js
│   └── charts.test.js
├── API.md                # API notes: endpoints, JWT, verified queries
└── roadmap.md            # learning roadmap and log
```

Data flows in one direction: **auth** → **api** → **transform** → **view** (DOM + SVG).

## GraphQL queries used

- **Normal:** `user { id login auditRatio totalUp totalDown }`
- **With arguments and variables:** `transaction(where: …, order_by: …)` filtered by `$userId` and `$eventPath`
- **Nested:** each transaction's `object { name type }`

## Run locally

ES modules don't load over `file://`, so serve the folder:

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Tests

The pure logic (data shaping and the chart scale) has unit tests, with Node as a dev-only tool:

```sh
node --test
```

### Manual checklist (run before every deploy)

- [ ] Sign in with username
- [ ] Sign in with email
- [ ] Wrong password shows an error
- [ ] Log out returns to the login page
- [ ] Refresh while logged in stays on the profile
- [ ] Garbage or expired token in `localStorage` returns to the login page
- [ ] Both charts render; tooltips appear on hover
- [ ] Phone width (about 375px): cards stack, charts scroll sideways

## Deployment

Hosted on GitHub Pages from the `main` branch (root folder). Every path is relative (`./js/main.js`), so the site works from the `/reboot-graphql/` subfolder. No credentials are stored in the repo; you type them at runtime.
