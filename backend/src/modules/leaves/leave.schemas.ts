import { z } from "zod";

export const leaveListSchema = z.object({
  year: z.coerce
    .number()
    .int()
    .min(2020)
    .max(2100)
    .default(new Date().getUTCFullYear()),
  departmentId: z.uuid().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED", "CANCELLED"]).optional(),
});

export const leaveApplySchema = z.object({
  leaveTypeId: z.uuid(),
  startDate: z.iso.date(),
  endDate: z.iso.date(),
  isHalfDay: z.boolean().default(false),
  reason: z.string().trim().min(5).max(1000),
  attachmentName: z.string().trim().max(200).optional().nullable(),
  attachmentUrl: z.string().max(800_000).optional().nullable(),
});

export const leaveReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  reviewerComment: z.string().trim().max(500).optional().nullable(),
});
