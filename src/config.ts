// Bun only inlines the literal `process.env.PUBLIC_*` for vars that are set at bundle
// time. An unset var stays a literal `process.env.X`, and `process` does not exist in
// the browser, so each read is wrapped in try/catch. (Do not use `typeof process`:
// the bundler folds it to "undefined" and drops the inlined branch.)
const issuer = (read(() => process.env.PUBLIC_ISSUER) ?? "").replace(/\/+$/, "");

function read(f: () => string | undefined): string | undefined {
  try {
    return f();
  } catch {
    return undefined;
  }
}

export const config = {
  issuer,
  clientId: read(() => process.env.PUBLIC_CLIENT_ID) ?? "",
  adminApi: (read(() => process.env.PUBLIC_ADMIN_API) || `${issuer}/admin/api/v1`).replace(/\/+$/, ""),
  redirectUri: `${location.origin}/callback`,
  postLogoutRedirectUri: `${location.origin}/`,
  scope: "openid profile admin:users offline_access",
};

export const configProblem =
  !config.issuer || !config.clientId
    ? "PUBLIC_ISSUER and PUBLIC_CLIENT_ID must be set (see .env.example)."
    : null;
