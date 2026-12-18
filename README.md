# Kapu IdP admin frontend

Static React SPA for managing users and role assignments of kapu-idp-go.
Spec: https://github.com/bogolyandras/kapu-idp-go/blob/main/docs/admin-frontend.md

Stack: Bun (package manager, dev server, bundler, tests), React, react-router, oidc-client-ts.

## Run
1. `bun install`
2. `cp .env.example .env` and set `PUBLIC_ISSUER`, `PUBLIC_CLIENT_ID`
3. Register the client in the IdP with redirect URI `http://localhost:5173/callback`
4. `bun run dev` (http://localhost:5173)

### Ad hoc config (no `.env`)
`PUBLIC_*` variables from the shell are inlined too, and take precedence over `.env`:

```sh
# Git Bash
PUBLIC_ISSUER=https://auth.cestlavie.ovh PUBLIC_CLIENT_ID=admin-app bun run dev
```
```powershell
# PowerShell
$env:PUBLIC_ISSUER="https://auth.cestlavie.ovh"; $env:PUBLIC_CLIENT_ID="admin-app"; bun run dev
```

Bun inlines only variables that are set. If `PUBLIC_ISSUER` or `PUBLIC_CLIENT_ID` is missing, the page fails with `process is not defined`. Set them and restart.

Other scripts: `bun run build`, `bun run typecheck`, `bun test`.
Serve `dist/` with an SPA fallback to `index.html` (needed for `/callback`).
