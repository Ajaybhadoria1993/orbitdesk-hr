import { apiClient } from "@/services/api-client";
import type { LeaveBalance, LeaveRequest, LeaveType } from "@/types/api";

export interface LeaveWorkspace {
  requests: LeaveRequest[];
  leaveTypes: LeaveType[];
  balances: LeaveBalance[];
  summary: {
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
  };
  currentEmployeeId: string | null;
}

export function getLeaves(query: URLSearchParams) {
  return apiClient<LeaveWorkspace>(`/leaves?${query}`);
}
export function applyLeave(payload: {
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  isHalfDay: boolean;
  reason: string;
  attachmentName?: string | null;
  attachmentUrl?: string | null;
}) {
  return apiClient<LeaveRequest>("/leaves", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export function reviewLeave(
  id: string,
  status: "APPROVED" | "REJECTED",
  reviewerComment?: string | null,
) {
  return apiClient<LeaveRequest>(`/leaves/${id}/review`, {
    method: "PATCH",
    body: JSON.stringify({ status, reviewerComment }),
  });
}
export function cancelLeave(id: string) {
  return apiClient<LeaveRequest>(`/leaves/${id}/cancel`, { method: "PATCH" });
}
