CREATE TYPE "AttendanceStatus" AS ENUM (
  'PRESENT',
  'ABSENT',
  'HALF_DAY',
  'WORK_FROM_HOME',
  'PAID_LEAVE',
  'UNPAID_LEAVE',
  'HOLIDAY',
  'WEEKEND'
);

CREATE TYPE "CorrectionStatus" AS ENUM (
  'PENDING',
  'APPROVED',
  'REJECTED'
);

CREATE TABLE "attendance" (
  "id" UUID NOT NULL,
  "companyId" UUID NOT NULL,
  "employeeId" UUID NOT NULL,
  "date" DATE NOT NULL,
  "checkIn" TIMESTAMP(3),
  "checkOut" TIMESTAMP(3),
  "totalMinutes" INTEGER NOT NULL DEFAULT 0,
  "overtimeMinutes" INTEGER NOT NULL DEFAULT 0,
  "lateMinutes" INTEGER NOT NULL DEFAULT 0,
  "earlyLeaveMinutes" INTEGER NOT NULL DEFAULT 0,
  "status" "AttendanceStatus" NOT NULL DEFAULT 'PRESENT',
  "notes" TEXT,
  "source" TEXT NOT NULL DEFAULT 'MANUAL',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "attendance_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "attendance_corrections" (
  "id" UUID NOT NULL,
  "attendanceId" UUID NOT NULL,
  "employeeId" UUID NOT NULL,
  "requestedCheckIn" TIMESTAMP(3),
  "requestedCheckOut" TIMESTAMP(3),
  "reason" TEXT NOT NULL,
  "status" "CorrectionStatus" NOT NULL DEFAULT 'PENDING',
  "reviewerId" UUID,
  "reviewerComment" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "attendance_corrections_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "attendance_employeeId_date_key"
  ON "attendance"("employeeId", "date");
CREATE INDEX "attendance_companyId_date_status_idx"
  ON "attendance"("companyId", "date", "status");
CREATE INDEX "attendance_employeeId_date_idx"
  ON "attendance"("employeeId", "date");
CREATE INDEX "attendance_corrections_employeeId_status_idx"
  ON "attendance_corrections"("employeeId", "status");
CREATE INDEX "attendance_corrections_attendanceId_idx"
  ON "attendance_corrections"("attendanceId");
CREATE INDEX "attendance_corrections_status_createdAt_idx"
  ON "attendance_corrections"("status", "createdAt");

ALTER TABLE "attendance"
  ADD CONSTRAINT "attendance_employeeId_fkey"
  FOREIGN KEY ("employeeId") REFERENCES "employees"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "attendance_corrections"
  ADD CONSTRAINT "attendance_corrections_attendanceId_fkey"
  FOREIGN KEY ("attendanceId") REFERENCES "attendance"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "attendance_corrections"
  ADD CONSTRAINT "attendance_corrections_employeeId_fkey"
  FOREIGN KEY ("employeeId") REFERENCES "employees"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
