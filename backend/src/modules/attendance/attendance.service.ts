import type { Prisma } from "@prisma/client";
import { prisma } from "../../config/prisma.js";
import { AppError } from "../../utils/app-error.js";
import type { AccessTokenPayload } from "../auth/auth.types.js";
import type { z } from "zod";
import type {
  attendanceListSchema,
  attendanceUpsertSchema,
  correctionReviewSchema,
  correctionSchema,
} from "./attendance.schemas.js";

type ListInput = z.infer<typeof attendanceListSchema>;
type UpsertInput = z.infer<typeof attendanceUpsertSchema>;
type CorrectionInput = z.infer<typeof correctionSchema>;
type ReviewInput = z.infer<typeof correctionReviewSchema>;

const include = {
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
} satisfies Prisma.AttendanceInclude;

async function context(auth: AccessTokenPayload) {
  const user = await prisma.user.findFirst({
    where: { id: auth.sub, deletedAt: null },
    select: { companyId: true, employee: { select: { id: true } } },
  });
  if (!user) throw new AppError("Authenticated user was not found", 401);
  return { companyId: user.companyId, employeeId: user.employee?.id ?? null };
}

function day(value: string) {
  return new Date(`${value}T00:00:00.000Z`);
}

function metrics(checkIn?: Date | null, checkOut?: Date | null) {
  if (!checkIn || !checkOut) {
    return {
      totalMinutes: 0,
      overtimeMinutes: 0,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
    };
  }
  const totalMinutes = Math.max(
    0,
    Math.round((checkOut.getTime() - checkIn.getTime()) / 60000),
  );
  const start = new Date(checkIn);
  start.setUTCHours(9, 30, 0, 0);
  const end = new Date(checkOut);
  end.setUTCHours(18, 30, 0, 0);
  return {
    totalMinutes,
    overtimeMinutes: Math.max(0, totalMinutes - 540),
    lateMinutes: Math.max(
      0,
      Math.round((checkIn.getTime() - start.getTime()) / 60000),
    ),
    earlyLeaveMinutes: Math.max(
      0,
      Math.round((end.getTime() - checkOut.getTime()) / 60000),
    ),
  };
}

export async function listAttendance(
  auth: AccessTokenPayload,
  input: ListInput,
) {
  const { companyId } = await context(auth);
  const where: Prisma.AttendanceWhereInput = {
    companyId,
    date: { gte: day(input.dateFrom), lte: day(input.dateTo) },
    ...(input.employeeId ? { employeeId: input.employeeId } : {}),
    ...(input.status ? { status: input.status } : {}),
    ...(input.departmentId
      ? { employee: { departmentId: input.departmentId, deletedAt: null } }
      : {}),
  };
  const records = await prisma.attendance.findMany({
    where,
    include,
    orderBy: [{ date: "desc" }, { employee: { firstName: "asc" } }],
  });
  const summary = records.reduce(
    (result, record) => {
      result.total += 1;
      if (record.status === "PRESENT" || record.status === "WORK_FROM_HOME")
        result.present += 1;
      if (record.status === "ABSENT") result.absent += 1;
      if (record.status === "HALF_DAY") result.halfDay += 1;
      result.totalMinutes += record.totalMinutes;
      result.overtimeMinutes += record.overtimeMinutes;
      return result;
    },
    {
      total: 0,
      present: 0,
      absent: 0,
      halfDay: 0,
      totalMinutes: 0,
      overtimeMinutes: 0,
    },
  );
  const corrections = await prisma.attendanceCorrection.findMany({
    where: { attendance: { companyId }, status: "PENDING" },
    include: {
      employee: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          employeeCode: true,
        },
      },
      attendance: {
        select: { id: true, date: true, checkIn: true, checkOut: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return { records, summary, corrections };
}

export async function upsertAttendance(
  auth: AccessTokenPayload,
  input: UpsertInput,
) {
  const { companyId } = await context(auth);
  const employee = await prisma.employee.findFirst({
    where: { id: input.employeeId, companyId, deletedAt: null },
  });
  if (!employee) throw new AppError("Employee was not found", 404);
  const checkIn = input.checkIn ? new Date(input.checkIn) : null;
  const checkOut = input.checkOut ? new Date(input.checkOut) : null;
  if (checkIn && checkOut && checkOut <= checkIn)
    throw new AppError("Check-out must be after check-in", 400);
  return prisma.attendance.upsert({
    where: {
      employeeId_date: { employeeId: input.employeeId, date: day(input.date) },
    },
    update: {
      checkIn,
      checkOut,
      status: input.status,
      notes: input.notes ?? null,
      source: "MANUAL",
      ...metrics(checkIn, checkOut),
    },
    create: {
      companyId,
      employeeId: input.employeeId,
      date: day(input.date),
      checkIn,
      checkOut,
      status: input.status,
      notes: input.notes ?? null,
      source: "MANUAL",
      ...metrics(checkIn, checkOut),
    },
    include,
  });
}

export async function punch(auth: AccessTokenPayload, action: "in" | "out") {
  const { companyId, employeeId } = await context(auth);
  if (!employeeId)
    throw new AppError(
      "Your user account is not linked to an employee profile",
      409,
    );
  const now = new Date();
  const date = day(now.toISOString().slice(0, 10));
  const existing = await prisma.attendance.findUnique({
    where: { employeeId_date: { employeeId, date } },
  });
  if (action === "in") {
    if (existing?.checkIn)
      throw new AppError("You have already checked in today", 409);
    return prisma.attendance.upsert({
      where: { employeeId_date: { employeeId, date } },
      update: { checkIn: now, status: "PRESENT", source: "SELF_SERVICE" },
      create: {
        companyId,
        employeeId,
        date,
        checkIn: now,
        status: "PRESENT",
        source: "SELF_SERVICE",
      },
      include,
    });
  }
  if (!existing?.checkIn)
    throw new AppError("Check in before checking out", 409);
  if (existing.checkOut)
    throw new AppError("You have already checked out today", 409);
  return prisma.attendance.update({
    where: { id: existing.id },
    data: { checkOut: now, ...metrics(existing.checkIn, now) },
    include,
  });
}

export async function requestCorrection(
  auth: AccessTokenPayload,
  input: CorrectionInput,
) {
  const { companyId, employeeId } = await context(auth);
  if (!employeeId)
    throw new AppError(
      "Your user account is not linked to an employee profile",
      409,
    );
  const attendance = await prisma.attendance.findFirst({
    where: { id: input.attendanceId, employeeId, companyId },
  });
  if (!attendance) throw new AppError("Attendance record was not found", 404);
  return prisma.attendanceCorrection.create({
    data: {
      attendanceId: input.attendanceId,
      employeeId,
      requestedCheckIn: input.requestedCheckIn
        ? new Date(input.requestedCheckIn)
        : null,
      requestedCheckOut: input.requestedCheckOut
        ? new Date(input.requestedCheckOut)
        : null,
      reason: input.reason,
    },
  });
}

export async function reviewCorrection(
  auth: AccessTokenPayload,
  id: string,
  input: ReviewInput,
) {
  const { companyId } = await context(auth);
  const correction = await prisma.attendanceCorrection.findFirst({
    where: { id, status: "PENDING", attendance: { companyId } },
    include: { attendance: true },
  });
  if (!correction)
    throw new AppError("Pending correction request was not found", 404);
  return prisma.$transaction(async (tx) => {
    if (input.status === "APPROVED") {
      const checkIn =
        correction.requestedCheckIn ?? correction.attendance.checkIn;
      const checkOut =
        correction.requestedCheckOut ?? correction.attendance.checkOut;
      await tx.attendance.update({
        where: { id: correction.attendanceId },
        data: {
          checkIn,
          checkOut,
          ...metrics(checkIn, checkOut),
          source: "CORRECTION",
        },
      });
    }
    return tx.attendanceCorrection.update({
      where: { id },
      data: {
        status: input.status,
        reviewerId: auth.sub,
        reviewerComment: input.reviewerComment ?? null,
        reviewedAt: new Date(),
      },
    });
  });
}
