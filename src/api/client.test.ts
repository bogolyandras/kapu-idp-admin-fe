import { afterEach, expect, mock, test } from "bun:test";

mock.module("../config", () => ({
  config: { adminApi: "http://idp/admin/api/v1" },
}));

let tokens = ["old", "new"];
let refreshes = 0;
mock.module("../auth/userManager", () => ({
  userManager: {
    getUser: async () => ({ expired: false, access_token: tokens[0] }),
    signinSilent: async () => {
      refreshes++;
      return { access_token: tokens[1] };
    },
    signinRedirect: async () => {},
  },
}));

const { api, ApiError } = await import("./client");
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  refreshes = 0;
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

test("401 invalid_token refreshes once and retries", async () => {
  const seen: string[] = [];
  globalThis.fetch = (async (_u: unknown, init: RequestInit) => {
    const auth = new Headers(init.headers).get("Authorization")!;
    seen.push(auth);
    return seen.length === 1 ? json(401, { error: "invalid_token", message: "x" }) : json(200, { users: [] });
  }) as unknown as typeof fetch;
  expect(await api("GET", "/users")).toEqual({ users: [] });
  expect(seen).toEqual(["Bearer old", "Bearer new"]);
  expect(refreshes).toBe(1);
});

test("maps error shape", async () => {
  globalThis.fetch = (async () => json(409, { error: "conflict", message: "username taken" })) as unknown as typeof fetch;
  const err = (await api("POST", "/users", {}).catch((e) => e)) as InstanceType<typeof ApiError>;
  expect(err).toBeInstanceOf(ApiError);
  expect(err.code).toBe("conflict");
  expect(err.display).toBe("username taken");
});

test("204 returns undefined", async () => {
  globalThis.fetch = (async () => new Response(null, { status: 204 })) as unknown as typeof fetch;
  expect(await api("DELETE", "/users/1")).toBeUndefined();
});

test("listUserGroups unwraps the groups array", async () => {
  const { listUserGroups } = await import("./users");
  let url = "";
  globalThis.fetch = (async (u: string) => {
    url = u;
    return json(200, { groups: [{ resource: "forgejo-a", group: "admin" }] });
  }) as unknown as typeof fetch;
  expect(await listUserGroups("u 1")).toEqual([{ resource: "forgejo-a", group: "admin" }]);
  expect(url).toBe("http://idp/admin/api/v1/users/u%201/groups");
});
