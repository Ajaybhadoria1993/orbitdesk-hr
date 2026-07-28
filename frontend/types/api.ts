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

export type AttendanceStatus =
  | "PRESENT"
  | "ABSENT"
  | "HALF_DAY"
  | "WORK_FROM_HOME"
  | "PAID_LEAVE"
  | "UNPAID_LEAVE"
  | "HOLIDAY"
  | "WEEKEND";

export interface AttendanceRecord {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string | null;
  checkOut: string | null;
  totalMinutes: number;
  overtimeMinutes: number;
  lateMinutes: number;
  earlyLeaveMinutes: number;
  status: AttendanceStatus;
  notes: string | null;
  source: string;
  employee: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    avatarType: AvatarType;
    avatarUrl: string | null;
    avatarKey: string | null;
    avatarColor: string;
    department: { id: string; name: string };
    designation: { name: string };
  };
}

export interface AttendanceCorrection {
  id: string;
  reason: string;
  requestedCheckIn: string | null;
  requestedCheckOut: string | null;
  createdAt: string;
  employee: {
    id: string;
    firstName: string;
    lastName: string;
    employeeCode: string;
  };
  attendance: {
    id: string;
    date: string;
    checkIn: string | null;
    checkOut: string | null;
  };
}

export type LeaveRequestStatus =
  "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export interface LeaveType {
  id: string;
  name: string;
  code: string;
  color: string;
  annualAllowance: number;
  isPaid: boolean;
  requiresDocument: boolean;
}

export interface LeaveBalance {
  id: string;
  allocated: number;
  used: number;
  pending: number;
  leaveType: LeaveType;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  startDate: string;
  endDate: string;
  days: number;
  isHalfDay: boolean;
  reason: string;
  attachmentName: string | null;
  attachmentUrl: string | null;
  status: LeaveRequestStatus;
  reviewerComment: string | null;
  createdAt: string;
  employee: AttendanceRecord["employee"];
  leaveType: LeaveType;
}
