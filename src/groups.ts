import type { Resource, RoleAssignment } from "./api/types";

/** Groups on `res` that the user would lose by removing `role`: those granted
 * by it and by none of the user's other roles on the same resource. */
export function groupsLostOnRemove(
  resources: Resource[],
  assigned: RoleAssignment[],
  res: string,
  role: string,
): string[] {
  const defs = resources.find((r) => r.id === res)?.roles ?? [];
  const groupsOf = (name: string) => defs.find((d) => d.name === name)?.groups ?? [];
  const kept = new Set(
    assigned.filter((a) => a.resource === res && a.role !== role).flatMap((a) => groupsOf(a.role)),
  );
  return groupsOf(role).filter((g) => !kept.has(g));
}
