import { apiClient } from "@/services/api-client";
import type {
  Employee,
  EmployeeOptions,
  EmployeeStatus,
  EmploymentType,
} from "@/types/api";

export interface EmployeePayload {
  employeeCode: string;
  firstName: string;
  lastName: string;
  workEmail: string;
  phone?: string | null;
  departmentId: string;
  designationId: string;
  managerId?: string | null;
  joiningDate: string;
  employmentType: EmploymentType;
  status: EmployeeStatus;
  location?: string | null;
  avatarType: "PRESET" | "INITIALS" | "UPLOAD";
  avatarUrl?: string | null;
  avatarKey?: string | null;
  avatarColor: string;
}

export function getEmployees(query: URLSearchParams) {
  return apiClient<{
    items: Employee[];
    pagination: {
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
    };
  }>(`/employees?${query}`);
}
export function getEmployee(id: string) {
  return apiClient<Employee>(`/employees/${id}`);
}
export function getEmployeeOptions() {
  return apiClient<EmployeeOptions>("/employees/options");
}
export function createEmployee(payload: EmployeePayload) {
  return apiClient<Employee>("/employees", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export function updateEmployee(id: string, payload: EmployeePayload) {
  return apiClient<Employee>(`/employees/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
export function setEmployeeStatus(id: string, status: EmployeeStatus) {
  return apiClient<Employee>(`/employees/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
export function deleteEmployee(id: string) {
  return apiClient<null>(`/employees/${id}`, { method: "DELETE" });
}
