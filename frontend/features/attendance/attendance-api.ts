import { apiClient } from "@/services/api-client";
import type {
  AttendanceCorrection,
  AttendanceRecord,
  AttendanceStatus,
} from "@/types/api";

export interface AttendanceResult {
  records: AttendanceRecord[];
  summary: {
    total: number;
    present: number;
    absent: number;
    halfDay: number;
    totalMinutes: number;
    overtimeMinutes: number;
  };
  corrections: AttendanceCorrection[];
}

export function getAttendance(query: URLSearchParams) {
  return apiClient<AttendanceResult>(`/attendance?${query}`);
}
export function saveAttendance(payload: {
  employeeId: string;
  date: string;
  checkIn?: string | null;
  checkOut?: string | null;
  status: AttendanceStatus;
  notes?: string | null;
}) {
  return apiClient<AttendanceRecord>("/attendance", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}
export function checkIn() {
  return apiClient<AttendanceRecord>("/attendance/check-in", {
    method: "POST",
  });
}
export function checkOut() {
  return apiClient<AttendanceRecord>("/attendance/check-out", {
    method: "POST",
  });
}
export function requestCorrection(payload: {
  attendanceId: string;
  requestedCheckIn?: string | null;
  requestedCheckOut?: string | null;
  reason: string;
}) {
  return apiClient<AttendanceCorrection>("/attendance/corrections", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
export function reviewCorrection(id: string, status: "APPROVED" | "REJECTED") {
  return apiClient<AttendanceCorrection>(`/attendance/corrections/${id}`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}
