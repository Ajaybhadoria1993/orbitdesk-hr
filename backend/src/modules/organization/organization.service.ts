import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/app-error.js";
import type { AccessTokenPayload } from "../auth/auth.types.js";
import type { z } from "zod";
import type {
  departmentSchema,
  designationSchema,
} from "./organization.schemas.js";

type DepartmentInput = z.infer<typeof departmentSchema>;
type DesignationInput = z.infer<typeof designationSchema>;

async function companyIdFor(auth: AccessTokenPayload) {
  const user = await prisma.user.findFirst({
    where: { id: auth.sub, deletedAt: null },
    select: { companyId: true },
  });
  if (!user) throw new AppError("Authenticated user was not found", 401);
  return user.companyId;
}

function duplicate(error: unknown): never {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  ) {
    throw new AppError("A record with this name or code already exists", 409);
  }
  throw error;
}

export async function listOrganization(auth: AccessTokenPayload) {
  const companyId = await companyIdFor(auth);
  const departments = await prisma.department.findMany({
    where: { companyId, deletedAt: null },
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          employees: { where: { deletedAt: null } },
          designations: { where: { deletedAt: null } },
        },
      },
      designations: {
        where: { deletedAt: null },
        orderBy: [{ level: "asc" }, { name: "asc" }],
        include: {
          _count: { select: { employees: { where: { deletedAt: null } } } },
        },
      },
    },
  });
  return { departments };
}

export async function createDepartment(
  auth: AccessTokenPayload,
  input: DepartmentInput,
) {
  const companyId = await companyIdFor(auth);
  const data = {
    name: input.name,
    code: input.code,
    description: input.description ?? null,
  };
  try {
    return await prisma.department.create({ data: { companyId, ...data } });
  } catch (error) {
    duplicate(error);
  }
}

export async function updateDepartment(
  auth: AccessTokenPayload,
  id: string,
  input: DepartmentInput,
) {
  const companyId = await companyIdFor(auth);
  const existing = await prisma.department.findFirst({
    where: { id, companyId, deletedAt: null },
  });
  if (!existing) throw new AppError("Department was not found", 404);
  const data = {
    name: input.name,
    code: input.code,
    description: input.description ?? null,
  };
  try {
    return await prisma.department.update({ where: { id }, data });
  } catch (error) {
    duplicate(error);
  }
}

export async function deleteDepartment(auth: AccessTokenPayload, id: string) {
  const companyId = await companyIdFor(auth);
  const department = await prisma.department.findFirst({
    where: { id, companyId, deletedAt: null },
    include: {
      _count: {
        select: {
          employees: { where: { deletedAt: null } },
          designations: { where: { deletedAt: null } },
        },
      },
    },
  });
  if (!department) throw new AppError("Department was not found", 404);
  if (department._count.employees || department._count.designations) {
    throw new AppError(
      "Move employees and remove designations before deleting this department",
      409,
    );
  }
  await prisma.department.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}

export async function createDesignation(
  auth: AccessTokenPayload,
  input: DesignationInput,
) {
  const companyId = await companyIdFor(auth);
  const department = await prisma.department.findFirst({
    where: { id: input.departmentId, companyId, deletedAt: null },
  });
  if (!department) throw new AppError("Department was not found", 404);
  try {
    return await prisma.designation.create({ data: { companyId, ...input } });
  } catch (error) {
    duplicate(error);
  }
}

export async function updateDesignation(
  auth: AccessTokenPayload,
  id: string,
  input: DesignationInput,
) {
  const companyId = await companyIdFor(auth);
  const [existing, department] = await Promise.all([
    prisma.designation.findFirst({
      where: { id, companyId, deletedAt: null },
    }),
    prisma.department.findFirst({
      where: { id: input.departmentId, companyId, deletedAt: null },
    }),
  ]);
  if (!existing) throw new AppError("Designation was not found", 404);
  if (!department) throw new AppError("Department was not found", 404);
  try {
    return await prisma.designation.update({ where: { id }, data: input });
  } catch (error) {
    duplicate(error);
  }
}

export async function deleteDesignation(auth: AccessTokenPayload, id: string) {
  const companyId = await companyIdFor(auth);
  const designation = await prisma.designation.findFirst({
    where: { id, companyId, deletedAt: null },
    include: {
      _count: { select: { employees: { where: { deletedAt: null } } } },
    },
  });
  if (!designation) throw new AppError("Designation was not found", 404);
  if (designation._count.employees) {
    throw new AppError(
      "Reassign employees before deleting this designation",
      409,
    );
  }
  await prisma.designation.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
