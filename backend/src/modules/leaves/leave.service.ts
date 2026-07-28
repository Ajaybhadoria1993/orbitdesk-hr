import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/app-error.js";
import type { AccessTokenPayload } from "../auth/auth.types.js";
import type { z } from "zod";
import type {
  leaveApplySchema,
  leaveListSchema,
  leaveReviewSchema,
} from "./leave.schemas.js";

type ListInput = z.infer<typeof leaveListSchema>;
type ApplyInput = z.infer<typeof leaveApplySchema>;
type ReviewInput = z.infer<typeof leaveReviewSchema>;

const requestInclude = {
  employee: {
    select: {
      id: true,
      employeeCode: true,
      firstName: true,
      lastName: true,
      avatarType: true,
      avatarUrl: true,
      avatarKey: true,
      avatarColor: true,
      department: { select: { id: true, name: true } },
      designation: { select: { name: true } },
    },
  },
  leaveType: true,
} satisfies Prisma.LeaveRequestInclude;

async function context(auth: AccessTokenPayload) {
  const user = await prisma.user.findFirst({
    where: { id: auth.sub, deletedAt: null },
    select: { companyId: true, employee: { select: { id: true } } },
  });
  if (!user) throw new AppError("Authenticated user was not found", 401);
  return { companyId: user.companyId, employeeId: user.employee?.id ?? null };
}

function date(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function workingDays(start: Date, end: Date, halfDay: boolean) {
  if (end < start)
    throw new AppError("End date must be on or after start date", 400);
  if (halfDay && start.getTime() !== end.getTime())
    throw new AppError(
      "Half-day leave must use the same start and end date",
      400,
    );
  let days = 0;
  for (
    const current = new Date(start);
    current <= end;
    current.setUTCDate(current.getUTCDate() + 1)
  ) {
    if (current.getUTCDay() !== 0 && current.getUTCDay() !== 6) days += 1;
  }
  if (!days) throw new AppError("Selected dates contain no working days", 400);
  return halfDay ? 0.5 : days;
}

export async function listLeaves(auth: AccessTokenPayload, input: ListInput) {
  const { companyId, employeeId } = await context(auth);
  const start = new Date(Date.UTC(input.year, 0, 1));
  const end = new Date(Date.UTC(input.year, 11, 31));
  const where: Prisma.LeaveRequestWhereInput = {
    companyId,
    startDate: { lte: end },
    endDate: { gte: start },
    ...(input.status ? { status: input.status } : {}),
    ...(input.departmentId
      ? { employee: { departmentId: input.departmentId } }
      : {}),
  };
  const [requests, leaveTypes, balances] = await Promise.all([
    prisma.leaveRequest.findMany({
      where,
      include: requestInclude,
      orderBy: { createdAt: "desc" },
    }),
    prisma.leaveType.findMany({
      where: { companyId, isActive: true },
      orderBy: { name: "asc" },
    }),
    employeeId
      ? prisma.leaveBalance.findMany({
          where: { employeeId, year: input.year },
          include: { leaveType: true },
          orderBy: { leaveType: { name: "asc" } },
        })
      : Promise.resolve([]),
  ]);
  const summary = requests.reduce(
    (result, item) => {
      result[
        item.status.toLowerCase() as
          "pending" | "approved" | "rejected" | "cancelled"
      ] += 1;
      return result;
    },
    { pending: 0, approved: 0, rejected: 0, cancelled: 0 },
  );
  return {
    requests,
    leaveTypes,
    balances,
    summary,
    currentEmployeeId: employeeId,
  };
}

export async function applyLeave(auth: AccessTokenPayload, input: ApplyInput) {
  const { companyId, employeeId } = await context(auth);
  if (!employeeId)
    throw new AppError(
      "Your user account is not linked to an employee profile",
      409,
    );
  const startDate = date(input.startDate);
  const endDate = date(input.endDate);
  const days = workingDays(startDate, endDate, input.isHalfDay);
  const leaveType = await prisma.leaveType.findFirst({
    where: { id: input.leaveTypeId, companyId, isActive: true },
  });
  if (!leaveType) throw new AppError("Leave type was not found", 404);
  const overlap = await prisma.leaveRequest.findFirst({
    where: {
      employeeId,
      status: { in: ["PENDING", "APPROVED"] },
      startDate: { lte: endDate },
      endDate: { gte: startDate },
    },
  });
  if (overlap)
    throw new AppError(
      "A pending or approved leave already overlaps these dates",
      409,
    );
  const balance = await prisma.leaveBalance.findUnique({
    where: {
      employeeId_leaveTypeId_year: {
        employeeId,
        leaveTypeId: leaveType.id,
        year: startDate.getUTCFullYear(),
      },
    },
  });
  if (
    leaveType.isPaid &&
    (!balance || balance.allocated - balance.used - balance.pending < days)
  ) {
    throw new AppError("Insufficient leave balance", 409);
  }
  return prisma.$transaction(async (tx) => {
    if (balance)
      await tx.leaveBalance.update({
        where: { id: balance.id },
        data: { pending: { increment: days } },
      });
    return tx.leaveRequest.create({
      data: {
        companyId,
        employeeId,
        leaveTypeId: leaveType.id,
        startDate,
        endDate,
        days,
        isHalfDay: input.isHalfDay,
        reason: input.reason,
        attachmentName: input.attachmentName ?? null,
        attachmentUrl: input.attachmentUrl ?? null,
      },
      include: requestInclude,
    });
  });
}

export async function reviewLeave(
  auth: AccessTokenPayload,
  id: string,
  input: ReviewInput,
) {
  const { companyId } = await context(auth);
  const request = await prisma.leaveRequest.findFirst({
    where: { id, companyId, status: "PENDING" },
    include: { leaveType: true },
  });
  if (!request) throw new AppError("Pending leave request was not found", 404);
  return prisma.$transaction(async (tx) => {
    const balance = await tx.leaveBalance.findUnique({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId: request.employeeId,
          leaveTypeId: request.leaveTypeId,
          year: request.startDate.getUTCFullYear(),
        },
      },
    });
    if (balance) {
      await tx.leaveBalance.update({
        where: { id: balance.id },
        data: {
          pending: { decrement: Math.min(balance.pending, request.days) },
          ...(input.status === "APPROVED"
            ? { used: { increment: request.days } }
            : {}),
        },
      });
    }
    return tx.leaveRequest.update({
      where: { id },
      data: {
        status: input.status,
        reviewerId: auth.sub,
        reviewerComment: input.reviewerComment ?? null,
        reviewedAt: new Date(),
      },
      include: requestInclude,
    });
  });
}

export async function cancelLeave(auth: AccessTokenPayload, id: string) {
  const { companyId, employeeId } = await context(auth);
  if (!employeeId) throw new AppError("Employee profile is required", 409);
  const request = await prisma.leaveRequest.findFirst({
    where: { id, companyId, employeeId, status: "PENDING" },
  });
  if (!request) throw new AppError("Pending leave request was not found", 404);
  return prisma.$transaction(async (tx) => {
    const balance = await tx.leaveBalance.findUnique({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId,
          leaveTypeId: request.leaveTypeId,
          year: request.startDate.getUTCFullYear(),
        },
      },
    });
    if (balance)
      await tx.leaveBalance.update({
        where: { id: balance.id },
        data: {
          pending: { decrement: Math.min(balance.pending, request.days) },
        },
      });
    return tx.leaveRequest.update({
      where: { id },
      data: { status: "CANCELLED" },
      include: requestInclude,
    });
  });
}
