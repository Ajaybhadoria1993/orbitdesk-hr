import { z } from "zod";

const optionalText = z.string().trim().max(255).optional().nullable();
const avatarBaseSchema = z.object({
  avatarType: z.enum(["PRESET", "INITIALS", "UPLOAD"]).default("INITIALS"),
  avatarUrl: z.string().max(750_000).optional().nullable(),
  avatarKey: z.string().trim().max(50).optional().nullable(),
  avatarColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .default("#10b981"),
});
const avatarSchema = avatarBaseSchema.superRefine((value, context) => {
  if (
    value.avatarType === "UPLOAD" &&
    !value.avatarUrl?.startsWith("data:image/")
  ) {
    context.addIssue({
      code: "custom",
      path: ["avatarUrl"],
      message: "A valid uploaded image is required",
    });
  }
});

const employeeBaseSchema = z.object({
  employeeCode: z.string().trim().min(2).max(30),
  firstName: z.string().trim().min(2).max(80),
  lastName: z.string().trim().min(1).max(80),
  workEmail: z.email().transform((value) => value.toLowerCase()),
  phone: optionalText,
  departmentId: z.uuid(),
  designationId: z.uuid(),
  managerId: z.uuid().optional().nullable(),
  joiningDate: z.iso.date(),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERN"]),
  status: z
    .enum(["ACTIVE", "INACTIVE", "ON_LEAVE", "TERMINATED"])
    .default("ACTIVE"),
  location: optionalText,
  dateOfBirth: z.iso.date().optional().nullable(),
  address: z.string().trim().max(1000).optional().nullable(),
  emergencyName: optionalText,
  emergencyPhone: optionalText,
});

export const employeeCreateSchema = employeeBaseSchema.merge(avatarSchema);

export const employeeUpdateSchema = employeeBaseSchema
  .partial()
  .merge(avatarBaseSchema.partial());

export const employeeListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  departmentId: z.uuid().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "ON_LEAVE", "TERMINATED"]).optional(),
  employmentType: z
    .enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERN"])
    .optional(),
  sortBy: z
    .enum(["firstName", "employeeCode", "joiningDate", "createdAt"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export const employeeStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE", "ON_LEAVE", "TERMINATED"]),
});

export type EmployeeCreateInput = z.infer<typeof employeeCreateSchema>;
export type EmployeeUpdateInput = z.infer<typeof employeeUpdateSchema>;
export type EmployeeListInput = z.infer<typeof employeeListSchema>;
