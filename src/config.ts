const issuer = (process.env.PUBLIC_ISSUER ?? "").replace(/\/+$/, "");

export const config = {
  issuer,
  clientId: process.env.PUBLIC_CLIENT_ID ?? "",
  adminApi: (process.env.PUBLIC_ADMIN_API || `${issuer}/admin/api/v1`).replace(/\/+$/, ""),
  redirectUri: `${location.origin}/callback`,
  postLogoutRedirectUri: `${location.origin}/`,
  scope: "openid admin:users offline_access",
};

export const configProblem =
  !config.issuer || !config.clientId
    ? "PUBLIC_ISSUER and PUBLIC_CLIENT_ID must be set (see .env.example)."
    : null;
