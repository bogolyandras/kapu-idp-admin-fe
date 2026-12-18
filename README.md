# Kapu IdP admin frontend

Static React SPA for managing users and role assignments of kapu-idp-go.
Spec: https://github.com/bogolyandras/kapu-idp-go/blob/main/docs/admin-frontend.md

Stack: Bun (package manager, dev server, bundler, tests), React, react-router, oidc-client-ts.

## Run
1. `bun install`
2. `cp .env.example .env` and set `PUBLIC_ISSUER`, `PUBLIC_CLIENT_ID`
3. Register the client in the IdP with redirect URI `http://localhost:5173/callback`
4. `bun run dev` (http://localhost:5173)

Other scripts: `bun run build`, `bun run typecheck`, `bun test`.
Serve `dist/` with an SPA fallback to `index.html` (needed for `/callback`).
