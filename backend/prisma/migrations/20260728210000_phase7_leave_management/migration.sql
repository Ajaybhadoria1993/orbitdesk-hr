CREATE TYPE "LeaveRequestStatus" AS ENUM (
  'PENDING',
  'APPROVED',
  'REJECTED',
  'CANCELLED'
);

CREATE TABLE "leave_types" (
  "id" UUID NOT NULL,
  "companyId" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "code" TEXT NOT NULL,
  "color" TEXT NOT NULL DEFAULT '#10b981',
  "annualAllowance" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "isPaid" BOOLEAN NOT NULL DEFAULT true,
  "requiresDocument" BOOLEAN NOT NULL DEFAULT false,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "leave_types_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "leave_balances" (
  "id" UUID NOT NULL,
  "employeeId" UUID NOT NULL,
  "leaveTypeId" UUID NOT NULL,
  "year" INTEGER NOT NULL,
  "allocated" DOUBLE PRECISION NOT NULL,
  "used" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "pending" DOUBLE PRECISION NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "leave_balances_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "leave_requests" (
  "id" UUID NOT NULL,
  "companyId" UUID NOT NULL,
  "employeeId" UUID NOT NULL,
  "leaveTypeId" UUID NOT NULL,
  "startDate" DATE NOT NULL,
  "endDate" DATE NOT NULL,
  "days" DOUBLE PRECISION NOT NULL,
  "isHalfDay" BOOLEAN NOT NULL DEFAULT false,
  "reason" TEXT NOT NULL,
  "attachmentName" TEXT,
  "attachmentUrl" TEXT,
  "status" "LeaveRequestStatus" NOT NULL DEFAULT 'PENDING',
  "reviewerId" UUID,
  "reviewerComment" TEXT,
  "reviewedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "leave_requests_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "leave_types_companyId_code_key"
  ON "leave_types"("companyId", "code");
CREATE INDEX "leave_types_companyId_isActive_idx"
  ON "leave_types"("companyId", "isActive");
CREATE UNIQUE INDEX "leave_balances_employeeId_leaveTypeId_year_key"
  ON "leave_balances"("employeeId", "leaveTypeId", "year");
CREATE INDEX "leave_balances_employeeId_year_idx"
  ON "leave_balances"("employeeId", "year");
CREATE INDEX "leave_requests_companyId_status_startDate_idx"
  ON "leave_requests"("companyId", "status", "startDate");
CREATE INDEX "leave_requests_employeeId_createdAt_idx"
  ON "leave_requests"("employeeId", "createdAt");
CREATE INDEX "leave_requests_leaveTypeId_idx"
  ON "leave_requests"("leaveTypeId");

ALTER TABLE "leave_types"
  ADD CONSTRAINT "leave_types_companyId_fkey"
  FOREIGN KEY ("companyId") REFERENCES "companies"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "leave_balances"
  ADD CONSTRAINT "leave_balances_employeeId_fkey"
  FOREIGN KEY ("employeeId") REFERENCES "employees"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "leave_balances"
  ADD CONSTRAINT "leave_balances_leaveTypeId_fkey"
  FOREIGN KEY ("leaveTypeId") REFERENCES "leave_types"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "leave_requests"
  ADD CONSTRAINT "leave_requests_employeeId_fkey"
  FOREIGN KEY ("employeeId") REFERENCES "employees"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "leave_requests"
  ADD CONSTRAINT "leave_requests_leaveTypeId_fkey"
  FOREIGN KEY ("leaveTypeId") REFERENCES "leave_types"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
