export const roleKeys = [
  "SUPER_ADMIN",
  "HR_ADMIN",
  "MANAGER",
  "EMPLOYEE",
] as const;

export type RoleKey = (typeof roleKeys)[number];

export interface AuthUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: {
    key: RoleKey;
    name: string;
    permissions: string[];
  };
}

export interface AccessTokenPayload {
  sub: string;
  email: string;
  role: RoleKey;
}
