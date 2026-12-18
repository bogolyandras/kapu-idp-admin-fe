import { config } from "../config";
import { userManager } from "../auth/userManager";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
  /** Message safe to show: server text for 400/409, generic otherwise. */
  get display(): string {
    if (this.status === 400 || this.status === 409) return this.message;
    if (this.status >= 500) return "Something went wrong on the server.";
    return this.message || `Request failed (${this.status})`;
  }
}

const notAdminListeners = new Set<() => void>();
export function onNotAdmin(fn: () => void): () => void {
  notAdminListeners.add(fn);
  return () => notAdminListeners.delete(fn);
}

async function accessToken(forceRefresh: boolean): Promise<string> {
  let user = await userManager.getUser();
  if (!user || user.expired || forceRefresh) {
    try {
      user = await userManager.signinSilent(); // refresh_token grant
    } catch {
      user = null;
    }
  }
  if (!user) {
    await userManager.signinRedirect({ state: { returnTo: location.pathname + location.search } });
    throw new ApiError(401, "invalid_token", "Signing in again");
  }
  return user.access_token;
}

async function send(path: string, init: RequestInit, token: string): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body !== undefined) headers.set("Content-Type", "application/json");
  return fetch(`${config.adminApi}${path}`, { ...init, headers });
}

async function toError(res: Response): Promise<ApiError> {
  let code = "unknown";
  let message = "";
  try {
    const body = (await res.json()) as { error?: string; message?: string };
    code = body.error ?? code;
    message = body.message ?? "";
  } catch {
    /* non-JSON body */
  }
  return new ApiError(res.status, code, message);
}

export async function api<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const init: RequestInit = {
    method,
    body: body === undefined ? undefined : JSON.stringify(body),
  };
  let res = await send(path, init, await accessToken(false));
  if (res.status === 401) {
    const err = await toError(res.clone());
    if (err.code === "invalid_token") res = await send(path, init, await accessToken(true));
  }
  if (!res.ok) {
    const err = await toError(res);
    if (err.status === 403 && err.code === "insufficient_scope") notAdminListeners.forEach((f) => f());
    if (err.status === 401) await userManager.signinRedirect({ state: { returnTo: location.pathname } });
    throw err;
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
