import { api } from "./client";
import type { EffectiveGroup, Resource, RoleAssignment, User } from "./types";

const enc = encodeURIComponent;

export const listUsers = async () => (await api<{ users: User[] }>("GET", "/users")).users;
export const getUser = (id: string) => api<User>("GET", `/users/${enc(id)}`);
export const createUser = (u: { username: string; email: string; password: string }) =>
  api<User>("POST", "/users", u);
export const deleteUser = (id: string) => api("DELETE", `/users/${enc(id)}`);
export const resetPassword = (id: string, password: string) =>
  api("PUT", `/users/${enc(id)}/password`, { password });

export const listUserRoles = async (id: string) =>
  (await api<{ roles: RoleAssignment[] }>("GET", `/users/${enc(id)}/roles`)).roles;
export const listUserGroups = async (id: string) =>
  (await api<{ groups: EffectiveGroup[] }>("GET", `/users/${enc(id)}/groups`)).groups;
export const assignRole = (id: string, resource: string, role: string) =>
  api("PUT", `/users/${enc(id)}/roles/${enc(resource)}/${enc(role)}`);
export const removeRole = (id: string, resource: string, role: string) =>
  api("DELETE", `/users/${enc(id)}/roles/${enc(resource)}/${enc(role)}`);

export const listResources = async () =>
  (await api<{ resources: Resource[] }>("GET", "/resources")).resources;
