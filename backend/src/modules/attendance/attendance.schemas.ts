import { z } from "zod";

export const attendanceListSchema = z.object({
  dateFrom: z.iso.date(),
  dateTo: z.iso.date(),
  departmentId: z.uuid().optional(),
  employeeId: z.uuid().optional(),
  status: z
    .enum([
      "PRESENT",
      "ABSENT",
      "HALF_DAY",
      "WORK_FROM_HOME",
      "PAID_LEAVE",
      "UNPAID_LEAVE",
      "HOLIDAY",
      "WEEKEND",
    ])
    .optional(),
});

export const attendanceUpsertSchema = z.object({
  employeeId: z.uuid(),
  date: z.iso.date(),
  checkIn: z.iso.datetime().optional().nullable(),
  checkOut: z.iso.datetime().optional().nullable(),
  status: z.enum([
    "PRESENT",
    "ABSENT",
    "HALF_DAY",
    "WORK_FROM_HOME",
    "PAID_LEAVE",
    "UNPAID_LEAVE",
    "HOLIDAY",
    "WEEKEND",
  ]),
  notes: z.string().trim().max(500).optional().nullable(),
});

export const correctionSchema = z.object({
  attendanceId: z.uuid(),
  requestedCheckIn: z.iso.datetime().optional().nullable(),
  requestedCheckOut: z.iso.datetime().optional().nullable(),
  reason: z.string().trim().min(5).max(500),
});

export const correctionReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  reviewerComment: z.string().trim().max(500).optional().nullable(),
});
