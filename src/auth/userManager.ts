import { InMemoryWebStorage, UserManager, WebStorageStateStore } from "oidc-client-ts";
import { config } from "../config";

// Tokens live in memory only. The short-lived PKCE state stays in sessionStorage
// (the library default) so it survives the redirect to the IdP.
export const userManager = new UserManager({
  authority: config.issuer,
  client_id: config.clientId,
  redirect_uri: config.redirectUri,
  post_logout_redirect_uri: config.postLogoutRedirectUri,
  response_type: "code", // PKCE S256 is the library default for code flow
  scope: config.scope,
  userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }),
  automaticSilentRenew: true, // uses the rotating refresh token
  loadUserInfo: true, // preferred_username is only served by /userinfo, not in the ID token
});
