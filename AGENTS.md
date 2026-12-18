# AGENTS.md

Guidance for AI coding agents working in this repository.

## What this is

A static React SPA (no backend of its own) for managing users and role assignments of the kapu-idp-go IdP. The authoritative spec is https://github.com/bogolyandras/kapu-idp-go/blob/main/docs/admin-frontend.md, and request/response shapes are in `docs/admin-api.md` of that repo. Read them before changing behaviour; the spec lists what is deliberately out of scope (client/resource editing, creating admins, editing username/email, assigning `admin:*` scopes).

Bun is the only JS tooling (package manager, dev server, bundler, test runner). Keep runtime dependencies minimal: currently only `react`, `react-dom`, `react-router`, `oidc-client-ts`. No UI kit, no data-fetching library.

## Commands

- `bun install`
- `bun run dev`: Bun dev server with HMR on http://localhost:5173 (`dev.ts`)
- `bun run build`: bundles `index.html` to `dist/`
- `bun run typecheck`: `tsc --noEmit`
- `bun test`; single file: `bun test src/api/client.test.ts`; single test: `bun test -t "<name>"`

There is no linter configured.

## Architecture

- **Config is build-time.** `src/config.ts` reads `process.env.PUBLIC_ISSUER` / `PUBLIC_CLIENT_ID` / `PUBLIC_ADMIN_API`. Bun only inlines vars matching `PUBLIC_*` (`bunfig.toml` for dev, `--env 'PUBLIC_*'` in the build script); anything else is not available in the browser. Redirect URIs are derived from `location.origin` (`/callback` and `/`).
- **Origin matters.** The IdP's CORS and redirect-URI matching are exact, so the app must run on an origin registered for the client (dev: `http://localhost:5173/callback`). Do not change the dev port casually. The server must fall back to `index.html` for unknown paths (`/callback` is a client route).
- **Auth** (`src/auth/`): `userManager.ts` is the single `oidc-client-ts` `UserManager`, with tokens in an `InMemoryWebStorage` (never localStorage; a reload re-runs sign-in via the IdP). `AuthProvider` handles the `/callback` redirect (guarded so the one-shot code exchange runs once) and exposes status `loading | authenticated | unauthenticated | not-admin | error`. `RequireAuth` gates the whole route tree and triggers the login redirect.
- **API layer** (`src/api/client.ts`): the one `api(method, path, body)` function used by `users.ts`. It attaches the bearer token, on `401 invalid_token` refreshes via `signinSilent` and retries exactly once, and throws `ApiError` (`display` shows the server message only for 400/409, a generic one for 5xx). A `403 insufficient_scope` notifies listeners (`onNotAdmin`), which flips `AuthProvider` to the `not-admin` screen. `client.test.ts` mocks `../config`, `../auth/userManager` and `fetch` via `mock.module`.
- **Pages** (`src/pages/`) load data with the small `useAsync` hook (`src/useAsync.ts`) and re-fetch via `reload()` after mutations. There is no global cache.

## Spec-driven UI rules to preserve

- The built-in resource (`builtin: true`, id `admin`) must never be offered in the role picker.
- Delete is disabled for `is_admin` users.
- The UI tells the operator that role changes only reach a token on its next refresh or login (up to 10 minutes).
- Password validation is server-side only (client checks "required"); show the server's message.
- The server has no paging or reverse role lookup; filter and sort in the client.
- Groups are read-only: the UI only shows them (role picker, resources page, "Effective groups" on user detail), never edits them. Always show a group together with its resource, since names are only unique per resource. Treat `groups` fields as optional when reading (older servers).
