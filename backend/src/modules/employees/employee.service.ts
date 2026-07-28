import { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/app-error.js";
import type { AccessTokenPayload } from "../auth/auth.types.js";
import type {
  EmployeeCreateInput,
  EmployeeListInput,
  EmployeeUpdateInput,
} from "./employee.schemas.js";

const employeeInclude = {
  department: { select: { id: true, name: true, code: true } },
  designation: { select: { id: true, name: true } },
  manager: {
    select: { id: true, firstName: true, lastName: true, employeeCode: true },
  },
} satisfies Prisma.EmployeeInclude;

async function getCompanyId(auth: AccessTokenPayload) {
  const user = await prisma.user.findFirst({
    where: { id: auth.sub, deletedAt: null },
    select: { companyId: true },
  });
  if (!user) throw new AppError("Authenticated user was not found", 401);
  return user.companyId;
}

function employeeData(input: EmployeeCreateInput | EmployeeUpdateInput) {
  const data = {
    ...input,
    joiningDate: input.joiningDate ? new Date(input.joiningDate) : undefined,
    dateOfBirth: input.dateOfBirth
      ? new Date(input.dateOfBirth)
      : input.dateOfBirth,
  };
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );
}

async function validateRelations(
  companyId: string,
  input: EmployeeCreateInput | EmployeeUpdateInput,
  employeeId?: string,
) {
  if (input.departmentId || input.designationId) {
    const designation = input.designationId
      ? await prisma.designation.findFirst({
          where: { id: input.designationId, companyId, deletedAt: null },
        })
      : null;
    if (input.designationId && !designation)
      throw new AppError("Designation was not found", 400);
    if (
      designation &&
      input.departmentId &&
      designation.departmentId !== input.departmentId
    ) {
      throw new AppError(
        "Designation does not belong to the selected department",
        400,
      );
    }
  }
  if (input.managerId) {
    if (input.managerId === employeeId)
      throw new AppError("An employee cannot manage themselves", 400);
    const manager = await prisma.employee.findFirst({
      where: { id: input.managerId, companyId, deletedAt: null },
    });
    if (!manager) throw new AppError("Manager was not found", 400);
  }
}

export async function listEmployees(
  auth: AccessTokenPayload,
  input: EmployeeListInput,
) {
  const companyId = await getCompanyId(auth);
  const where: Prisma.EmployeeWhereInput = {
    companyId,
    deletedAt: null,
    ...(input.departmentId ? { departmentId: input.departmentId } : {}),
    ...(input.status ? { status: input.status } : {}),
    ...(input.employmentType ? { employmentType: input.employmentType } : {}),
    ...(input.search
      ? {
          OR: [
            { firstName: { contains: input.search, mode: "insensitive" } },
            { lastName: { contains: input.search, mode: "insensitive" } },
            { employeeCode: { contains: input.search, mode: "insensitive" } },
            { workEmail: { contains: input.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const [items, total] = await prisma.$transaction([
    prisma.employee.findMany({
      where,
      include: employeeInclude,
      orderBy: { [input.sortBy]: input.sortOrder },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.employee.count({ where }),
  ]);
  return {
    items,
    pagination: {
      page: input.page,
      pageSize: input.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / input.pageSize)),
    },
  };
}

export async function getEmployeeOptions(auth: AccessTokenPayload) {
  const companyId = await getCompanyId(auth);
  const [departments, designations, managers] = await Promise.all([
    prisma.department.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, code: true },
    }),
    prisma.designation.findMany({
      where: { companyId, deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, departmentId: true },
    }),
    prisma.employee.findMany({
      where: { companyId, deletedAt: null, status: "ACTIVE" },
      orderBy: { firstName: "asc" },
      select: { id: true, firstName: true, lastName: true, employeeCode: true },
    }),
  ]);
  return { departments, designations, managers };
}

export async function getEmployee(auth: AccessTokenPayload, id: string) {
  const companyId = await getCompanyId(auth);
  const employee = await prisma.employee.findFirst({
    where: { id, companyId, deletedAt: null },
    include: {
      ...employeeInclude,
      directReports: {
        where: { deletedAt: null },
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
    },
  });
  if (!employee) throw new AppError("Employee was not found", 404);
  return employee;
}

export async function createEmployee(
  auth: AccessTokenPayload,
  input: EmployeeCreateInput,
) {
  const companyId = await getCompanyId(auth);
  await validateRelations(companyId, input);
  try {
    return await prisma.employee.create({
      data: {
        companyId,
        ...employeeData(input),
      } as Prisma.EmployeeUncheckedCreateInput,
      include: employeeInclude,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      throw new AppError("Employee ID or work email already exists", 409);
    throw error;
  }
}

export async function updateEmployee(
  auth: AccessTokenPayload,
  id: string,
  input: EmployeeUpdateInput,
) {
  const companyId = await getCompanyId(auth);
  await getEmployee(auth, id);
  await validateRelations(companyId, input, id);
  try {
    return await prisma.employee.update({
      where: { id },
      data: employeeData(input),
      include: employeeInclude,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      throw new AppError("Employee ID or work email already exists", 409);
    throw error;
  }
}

export async function archiveEmployee(auth: AccessTokenPayload, id: string) {
  await getEmployee(auth, id);
  await prisma.employee.update({
    where: { id },
    data: { deletedAt: new Date(), status: "INACTIVE", managerId: null },
  });
}
