# API reference — learn.reboot01.com

Everything here was verified by hand in Milestone 0 (2026-12-03) unless marked *unverified*.

## Endpoints

| Purpose | Method | URL | Auth header |
|---|---|---|---|
| Sign in (get JWT) | `POST` | `https://learn.reboot01.com/api/auth/signin` | `Authorization: Basic base64(login:password)` |
| GraphQL | `POST` | `https://learn.reboot01.com/api/graphql-engine/v1/graphql` | `Authorization: Bearer <JWT>` |
| GraphiQL (browser explorer) | `GET` | `https://learn.reboot01.com/graphiql/` | uses your platform session |

- Signin accepts `login:password` or `email:password`.
- Signin response body is the JWT as a JSON string (with quotes): strip them before use.
- GraphQL request body: `{ "query": "...", "variables": { ... } }`, `Content-Type: application/json`.
- GraphQL response: `{ "data": ..., "errors": [...] }`. Errors can come back with HTTP 200, so always check `errors`.

## My account (non-secret)

| Field | Value |
|---|---|
| login | `sabumlih` |
| user id | `8792` |
| module event | `/bahrain/bh-module` (eventId `1829`) |

Password and token are **not** stored here (see "Credentials" below).

## JWT

Payload claims (decoded, not verified, the browser can't verify the signature):

| Claim | Meaning |
|---|---|
| `sub` | user id, as a **string** (`"8792"`) |
| `iat` / `exp` | issued / expires (unix seconds). Lifetime = 24h |
| `https://hasura.io/jwt/claims` → `x-hasura-user-id` | same user id; Hasura uses it for row permissions |
| `https://hasura.io/jwt/claims` → `x-hasura-default-role` | `user` |

## Data rules learned

- **XP** = `transaction` with `type = "xp"` and `event.path = "/bahrain/bh-module"` → 610,275 (matches profile).
  This excludes Go piscine, JS piscine and prompt piscine XP (separate events).
- **Row permissions differ per table**: `transaction` and `user` return only my rows; `event_user` returns everyone's.
  Always filter by `userId` yourself.
- **Transaction types**: `xp`, `up`, `down`, `level`, and 16 `skill_*` (e.g. `skill_go`, `skill_js`).
  The official 01 docs list only xp/up/down: they are outdated. Trust the GraphiQL Docs panel.
- **Audit ratio**: `user.auditRatio` exists and equals `totalUp / totalDown`. Use it directly.
- `level` / `skill_*` amount semantics: *unverified*.

## Verified queries

```graphql
# identity + audit
{ user { id login auditRatio totalUp totalDown } }

# total module XP (generic: no hard-coded eventId)
{ transaction_aggregate(where: { type: {_eq: "xp"}, event: {path: {_eq: "/bahrain/bh-module"}} }) {
    aggregate { sum { amount } } } }

# with variables: { "userId": 8792 }
query ($userId: Int!) {
  event_user(where: { userId: {_eq: $userId}, event: {path: {_eq: "/bahrain/bh-module"}} }) { eventId }
}

# nested: transaction → object
{ transaction(where: {type: {_eq: "xp"}}, order_by: {createdAt: asc}, limit: 5) {
    amount createdAt path object { name type } } }
```

## curl recipes

```sh
DOMAIN=learn.reboot01.com
TOKEN=$(curl -s -u "sabumlih" -X POST "https://$DOMAIN/api/auth/signin" | tr -d '"')   # prompts for password

gql() { curl -s -X POST "https://$DOMAIN/api/graphql-engine/v1/graphql" \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d "$(jq -nc --arg q "$1" '{query:$q}')" | jq; }

gql '{ user { login } }'
```

## Credentials

Never commit the password or a JWT. This repo will be deployed to a public host, and a JWT grants full
access to the account for 24h. The app asks for credentials at runtime; curl prompts for the password.
