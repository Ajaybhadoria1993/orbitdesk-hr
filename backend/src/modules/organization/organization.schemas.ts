import { z } from "zod";

export const departmentSchema = z.object({
  name: z.string().trim().min(2).max(100),
  code: z
    .string()
    .trim()
    .min(2)
    .max(12)
    .transform((value) => value.toUpperCase()),
  description: z.string().trim().max(500).optional().nullable(),
});

export const designationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  departmentId: z.uuid(),
  level: z.coerce.number().int().min(1).max(20).default(1),
});
