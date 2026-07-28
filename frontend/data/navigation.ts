import {
  BarChart3,
  Bell,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  CircleDollarSign,
  ClipboardCheck,
  FileText,
  Gauge,
  Megaphone,
  Settings,
  ShieldCheck,
  Target,
  UserCog,
  UsersRound,
} from "lucide-react";
import type { RoleKey } from "@/types/api";

export interface NavigationItem {
  label: string;
  href: string;
  icon: typeof Gauge;
  roles: RoleKey[];
}

const allRoles: RoleKey[] = ["SUPER_ADMIN", "HR_ADMIN", "MANAGER", "EMPLOYEE"];
const adminRoles: RoleKey[] = ["SUPER_ADMIN", "HR_ADMIN"];

export const navigationItems: NavigationItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: Gauge, roles: allRoles },
  { label: "Employees", href: "/dashboard/employees", icon: UsersRound, roles: allRoles },
  { label: "Attendance", href: "/dashboard/attendance", icon: ClipboardCheck, roles: allRoles },
  { label: "Leaves", href: "/dashboard/leaves", icon: CalendarDays, roles: allRoles },
  { label: "Payroll", href: "/dashboard/payroll", icon: CircleDollarSign, roles: ["SUPER_ADMIN", "HR_ADMIN", "EMPLOYEE"] },
  { label: "Recruitment", href: "/dashboard/recruitment", icon: BriefcaseBusiness, roles: adminRoles },
  { label: "Performance", href: "/dashboard/performance", icon: Target, roles: allRoles },
  { label: "Departments", href: "/dashboard/departments", icon: Building2, roles: ["SUPER_ADMIN", "HR_ADMIN", "MANAGER"] },
  { label: "Documents", href: "/dashboard/documents", icon: FileText, roles: allRoles },
  { label: "Announcements", href: "/dashboard/announcements", icon: Megaphone, roles: allRoles },
  { label: "Holidays", href: "/dashboard/holidays", icon: Bell, roles: allRoles },
  { label: "Reports", href: "/dashboard/reports", icon: BarChart3, roles: ["SUPER_ADMIN", "HR_ADMIN", "MANAGER"] },
  { label: "Users & Roles", href: "/dashboard/users", icon: UserCog, roles: ["SUPER_ADMIN"] },
  { label: "Audit Logs", href: "/dashboard/audit-logs", icon: ShieldCheck, roles: ["SUPER_ADMIN", "HR_ADMIN"] },
  { label: "Settings", href: "/dashboard/settings", icon: Settings, roles: ["SUPER_ADMIN"] },
];
