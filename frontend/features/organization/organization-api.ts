import { apiClient } from "@/services/api-client";
import type {
  OrganizationDepartment,
  OrganizationDesignation,
} from "@/types/api";

export interface DepartmentPayload {
  name: string;
  code: string;
  description?: string | null;
}

export interface DesignationPayload {
  name: string;
  departmentId: string;
  level: number;
}

export function getOrganization() {
  return apiClient<{ departments: OrganizationDepartment[] }>("/organization");
}
export function createDepartment(payload: DepartmentPayload) {
  return apiClient<OrganizationDepartment>("/organization/departments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export function updateDepartment(id: string, payload: DepartmentPayload) {
  return apiClient<OrganizationDepartment>(`/organization/departments/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
export function deleteDepartment(id: string) {
  return apiClient<null>(`/organization/departments/${id}`, {
    method: "DELETE",
  });
}
export function createDesignation(payload: DesignationPayload) {
  return apiClient<OrganizationDesignation>("/organization/designations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export function updateDesignation(id: string, payload: DesignationPayload) {
  return apiClient<OrganizationDesignation>(
    `/organization/designations/${id}`,
    { method: "PUT", body: JSON.stringify(payload) },
  );
}
export function deleteDesignation(id: string) {
  return apiClient<null>(`/organization/designations/${id}`, {
    method: "DELETE",
  });
}
