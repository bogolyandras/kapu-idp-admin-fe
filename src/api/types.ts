export interface User {
  id: string;
  username: string;
  email: string;
  is_admin: boolean;
  created_at: string;
}

export interface RoleDef {
  name: string;
  scopes: string[];
  groups?: string[];
}

export interface Resource {
  id: string;
  name: string;
  audience: string;
  builtin: boolean;
  scopes: string[];
  groups?: string[];
  roles: RoleDef[];
  created_at: string;
}

export interface EffectiveGroup {
  resource: string;
  group: string;
}

export interface RoleAssignment {
  resource: string;
  role: string;
}
