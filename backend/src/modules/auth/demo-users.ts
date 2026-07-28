import type { AuthUser, RoleKey } from "./auth.types.js";

interface DemoUser extends AuthUser {
  password: string;
}

const permissionMap: Record<RoleKey, string[]> = {
  SUPER_ADMIN: ["*"],
  HR_ADMIN: ["employee.view", "employee.create", "employee.edit", "employee.delete", "attendance.manage", "leave.approve", "payroll.manage", "recruitment.manage", "documents.manage", "performance.manage", "reports.view"],
  MANAGER: ["employee.view", "leave.approve", "performance.manage", "reports.view"],
  EMPLOYEE: ["employee.view"],
};

export const demoUsers: DemoUser[] = [
  { id: "00000000-0000-4000-8000-000000000001", email: "admin@orbitdesk.test", firstName: "Aarav", lastName: "Sharma", password: "demo123", role: { key: "SUPER_ADMIN", name: "Super Admin", permissions: permissionMap.SUPER_ADMIN } },
  { id: "00000000-0000-4000-8000-000000000002", email: "hr@orbitdesk.test", firstName: "Meera", lastName: "Iyer", password: "demo123", role: { key: "HR_ADMIN", name: "HR Admin", permissions: permissionMap.HR_ADMIN } },
  { id: "00000000-0000-4000-8000-000000000003", email: "manager@orbitdesk.test", firstName: "Daniel", lastName: "Wilson", password: "demo123", role: { key: "MANAGER", name: "Manager", permissions: permissionMap.MANAGER } },
  { id: "00000000-0000-4000-8000-000000000004", email: "employee@orbitdesk.test", firstName: "Ananya", lastName: "Patel", password: "demo123", role: { key: "EMPLOYEE", name: "Employee", permissions: permissionMap.EMPLOYEE } },
];
