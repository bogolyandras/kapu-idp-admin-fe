import { expect, test } from "bun:test";
import { groupsLostOnRemove } from "./groups";
import type { Resource } from "./api/types";

const res = (roles: Resource["roles"]): Resource => ({
  id: "f", name: "F", audience: "a", builtin: false, scopes: [], roles, created_at: "",
});
const resources = [res([
  { name: "admin", scopes: [], groups: ["admin", "user"] },
  { name: "member", scopes: [], groups: ["user"] },
  { name: "legacy", scopes: [] },
])];

test("only groups not kept by other roles are lost", () => {
  const assigned = [{ resource: "f", role: "admin" }, { resource: "f", role: "member" }];
  expect(groupsLostOnRemove(resources, assigned, "f", "admin")).toEqual(["admin"]);
});
test("sole role loses all its groups", () => {
  expect(groupsLostOnRemove(resources, [{ resource: "f", role: "admin" }], "f", "admin")).toEqual(["admin", "user"]);
});
test("missing groups field is tolerated", () => {
  expect(groupsLostOnRemove(resources, [{ resource: "f", role: "legacy" }], "f", "legacy")).toEqual([]);
});
