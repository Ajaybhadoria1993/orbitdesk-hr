export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

export interface ApiError {
  success: false;
  message: string;
  errors: Array<{ field?: string; message: string }>;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export type RoleKey = "SUPER_ADMIN" | "HR_ADMIN" | "MANAGER" | "EMPLOYEE";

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

export type EmployeeStatus = "ACTIVE" | "INACTIVE" | "ON_LEAVE" | "TERMINATED";
export type EmploymentType = "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERN";
export type AvatarType = "PRESET" | "INITIALS" | "UPLOAD";

export interface Employee {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  phone: string | null;
  joiningDate: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  location: string | null;
  dateOfBirth: string | null;
  address: string | null;
  emergencyName: string | null;
  emergencyPhone: string | null;
  avatarType: AvatarType;
  avatarUrl: string | null;
  avatarKey: string | null;
  avatarColor: string;
  department: { id: string; name: string; code: string };
  designation: { id: string; name: string };
  manager: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  } | null;
  directReports?: Array<{
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  }>;
}

export interface EmployeeOptions {
  departments: Array<{ id: string; name: string; code: string }>;
  designations: Array<{ id: string; name: string; departmentId: string }>;
  managers: Array<{
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  }>;
}

export interface OrganizationDesignation {
  id: string;
  name: string;
  level: number;
  departmentId: string;
  _count: { employees: number };
}

export interface OrganizationDepartment {
  id: string;
  name: string;
  code: string;
  description: string | null;
  _count: { employees: number; designations: number };
  designations: OrganizationDesignation[];
}
