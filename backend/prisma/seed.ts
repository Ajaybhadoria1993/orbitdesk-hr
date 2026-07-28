import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const permissions = [
  ["company.manage", "company", "Manage company settings"],
  ["user.manage", "users", "Manage users and roles"],
  ["employee.view", "employees", "View employee records"],
  ["employee.create", "employees", "Create employee records"],
  ["employee.edit", "employees", "Edit employee records"],
  ["employee.delete", "employees", "Delete employee records"],
  ["attendance.manage", "attendance", "Manage employee attendance"],
  ["leave.approve", "leaves", "Approve or reject leave requests"],
  ["payroll.manage", "payroll", "Manage payroll"],
  ["recruitment.manage", "recruitment", "Manage recruitment"],
  ["documents.manage", "documents", "Manage employee documents"],
  ["performance.manage", "performance", "Manage performance reviews"],
  ["reports.view", "reports", "View reports and analytics"],
  ["audit.view", "audit", "View audit logs"],
] as const;

const roleDefinitions = [
  {
    key: "SUPER_ADMIN",
    name: "Super Admin",
    description: "Full system and company access",
    permissions: permissions.map(([key]) => key),
  },
  {
    key: "HR_ADMIN",
    name: "HR Admin",
    description: "Manages core HR operations",
    permissions: [
      "employee.view",
      "employee.create",
      "employee.edit",
      "employee.delete",
      "attendance.manage",
      "leave.approve",
      "payroll.manage",
      "recruitment.manage",
      "documents.manage",
      "performance.manage",
      "reports.view",
    ],
  },
  {
    key: "MANAGER",
    name: "Manager",
    description: "Manages assigned teams and approvals",
    permissions: [
      "employee.view",
      "leave.approve",
      "performance.manage",
      "reports.view",
    ],
  },
  {
    key: "EMPLOYEE",
    name: "Employee",
    description: "Standard employee self-service access",
    permissions: ["employee.view"],
  },
] as const;

const demoUsers = [
  {
    roleKey: "SUPER_ADMIN",
    email: "admin@orbitdesk.test",
    firstName: "Aarav",
    lastName: "Sharma",
  },
  {
    roleKey: "HR_ADMIN",
    email: "hr@orbitdesk.test",
    firstName: "Meera",
    lastName: "Iyer",
  },
  {
    roleKey: "MANAGER",
    email: "manager@orbitdesk.test",
    firstName: "Daniel",
    lastName: "Wilson",
  },
  {
    roleKey: "EMPLOYEE",
    email: "employee@orbitdesk.test",
    firstName: "Ananya",
    lastName: "Patel",
  },
] as const;

async function main() {
  const permissionRecords = await Promise.all(
    permissions.map(([key, module, description]) =>
      prisma.permission.upsert({
        where: { key },
        update: { module, description },
        create: { key, module, description },
      }),
    ),
  );

  const permissionByKey = new Map(
    permissionRecords.map((permission) => [permission.key, permission.id]),
  );

  for (const definition of roleDefinitions) {
    const role = await prisma.role.upsert({
      where: { key: definition.key },
      update: {
        name: definition.name,
        description: definition.description,
        isSystem: true,
      },
      create: {
        key: definition.key,
        name: definition.name,
        description: definition.description,
        isSystem: true,
      },
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    await prisma.rolePermission.createMany({
      data: definition.permissions.map((permissionKey) => ({
        roleId: role.id,
        permissionId: permissionByKey.get(permissionKey)!,
      })),
      skipDuplicates: true,
    });
  }

  const company = await prisma.company.upsert({
    where: { slug: "orbitdesk-demo" },
    update: { name: "OrbitDesk Demo Company" },
    create: { name: "OrbitDesk Demo Company", slug: "orbitdesk-demo" },
  });
  const passwordHash = await bcrypt.hash("demo123", 12);

  for (const demoUser of demoUsers) {
    const role = await prisma.role.findUniqueOrThrow({
      where: { key: demoUser.roleKey },
    });
    await prisma.user.upsert({
      where: {
        companyId_email: {
          companyId: company.id,
          email: demoUser.email,
        },
      },
      update: {
        roleId: role.id,
        passwordHash,
        firstName: demoUser.firstName,
        lastName: demoUser.lastName,
        status: "ACTIVE",
      },
      create: {
        companyId: company.id,
        roleId: role.id,
        email: demoUser.email,
        passwordHash,
        firstName: demoUser.firstName,
        lastName: demoUser.lastName,
      },
    });
  }

  const departmentSeeds = [
    {
      name: "People & Culture",
      code: "P&C",
      designations: ["HR Director", "People Operations Partner"],
    },
    {
      name: "Engineering",
      code: "ENG",
      designations: [
        "Engineering Manager",
        "Senior Software Engineer",
        "Software Engineer",
      ],
    },
    {
      name: "Product & Design",
      code: "PD",
      designations: ["Product Manager", "Product Designer"],
    },
    {
      name: "Revenue",
      code: "REV",
      designations: ["Sales Manager", "Account Executive"],
    },
  ];
  const designationByName = new Map<string, string>();
  for (const item of departmentSeeds) {
    const department = await prisma.department.upsert({
      where: { companyId_code: { companyId: company.id, code: item.code } },
      update: { name: item.name, deletedAt: null },
      create: { companyId: company.id, name: item.name, code: item.code },
    });
    for (const name of item.designations) {
      const designation = await prisma.designation.upsert({
        where: {
          companyId_departmentId_name: {
            companyId: company.id,
            departmentId: department.id,
            name,
          },
        },
        update: { deletedAt: null },
        create: { companyId: company.id, departmentId: department.id, name },
      });
      designationByName.set(name, designation.id);
    }
  }

  const employeeSeeds = [
    {
      employeeCode: "OD-1001",
      firstName: "Aarav",
      lastName: "Sharma",
      workEmail: "aarav.sharma@orbitdesk.test",
      department: "People & Culture",
      designation: "HR Director",
      location: "Bengaluru",
      avatarKey: "aurora",
      avatarColor: "#06b6d4",
    },
    {
      employeeCode: "OD-1002",
      firstName: "Meera",
      lastName: "Iyer",
      workEmail: "meera.iyer@orbitdesk.test",
      department: "People & Culture",
      designation: "People Operations Partner",
      location: "Mumbai",
      avatarKey: "nova",
      avatarColor: "#8b5cf6",
    },
    {
      employeeCode: "OD-1003",
      firstName: "Daniel",
      lastName: "Wilson",
      workEmail: "daniel.wilson@orbitdesk.test",
      department: "Engineering",
      designation: "Engineering Manager",
      location: "Remote",
      avatarKey: "cosmo",
      avatarColor: "#f97316",
    },
    {
      employeeCode: "OD-1004",
      firstName: "Ananya",
      lastName: "Patel",
      workEmail: "ananya.patel@orbitdesk.test",
      department: "Product & Design",
      designation: "Product Designer",
      location: "Pune",
      avatarKey: null,
      avatarColor: "#10b981",
    },
    {
      employeeCode: "OD-1005",
      firstName: "Kabir",
      lastName: "Mehta",
      workEmail: "kabir.mehta@orbitdesk.test",
      department: "Engineering",
      designation: "Senior Software Engineer",
      location: "Hyderabad",
      avatarKey: "pixel",
      avatarColor: "#ec4899",
    },
  ];
  const departmentRecords = await prisma.department.findMany({
    where: { companyId: company.id },
  });
  for (const employee of employeeSeeds) {
    const departmentId = departmentRecords.find(
      (department) => department.name === employee.department,
    )!.id;
    await prisma.employee.upsert({
      where: {
        companyId_employeeCode: {
          companyId: company.id,
          employeeCode: employee.employeeCode,
        },
      },
      update: {
        firstName: employee.firstName,
        lastName: employee.lastName,
        workEmail: employee.workEmail,
        departmentId,
        designationId: designationByName.get(employee.designation)!,
        location: employee.location,
        deletedAt: null,
      },
      create: {
        companyId: company.id,
        employeeCode: employee.employeeCode,
        firstName: employee.firstName,
        lastName: employee.lastName,
        workEmail: employee.workEmail,
        departmentId,
        designationId: designationByName.get(employee.designation)!,
        joiningDate: new Date("2025-04-01"),
        employmentType: "FULL_TIME",
        status: "ACTIVE",
        location: employee.location,
        avatarType: employee.avatarKey ? "PRESET" : "INITIALS",
        avatarKey: employee.avatarKey,
        avatarColor: employee.avatarColor,
      },
    });
  }

  const userEmployeeLinks = [
    ["admin@orbitdesk.test", "OD-1001"],
    ["hr@orbitdesk.test", "OD-1002"],
    ["manager@orbitdesk.test", "OD-1003"],
    ["employee@orbitdesk.test", "OD-1004"],
  ] as const;
  for (const [email, employeeCode] of userEmployeeLinks) {
    const [user, employee] = await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { companyId_email: { companyId: company.id, email } },
      }),
      prisma.employee.findUniqueOrThrow({
        where: {
          companyId_employeeCode: { companyId: company.id, employeeCode },
        },
      }),
    ]);
    await prisma.employee.update({
      where: { id: employee.id },
      data: { userId: user.id },
    });
  }

  const employees = await prisma.employee.findMany({
    where: { companyId: company.id, deletedAt: null },
    orderBy: { employeeCode: "asc" },
  });
  const current = new Date();
  const year = current.getUTCFullYear();
  const month = current.getUTCMonth();
  const finalDay = Math.min(current.getUTCDate(), 20);
  for (let dateNumber = 1; dateNumber <= finalDay; dateNumber += 1) {
    const date = new Date(Date.UTC(year, month, dateNumber));
    if (date.getUTCDay() === 0 || date.getUTCDay() === 6) continue;
    for (const [index, employee] of employees.entries()) {
      const absent = (dateNumber + index) % 13 === 0;
      const halfDay = !absent && (dateNumber + index) % 11 === 0;
      const workFromHome =
        !absent && !halfDay && (dateNumber + index) % 7 === 0;
      const checkIn = absent
        ? null
        : new Date(
            Date.UTC(
              year,
              month,
              dateNumber,
              9,
              20 + ((index * 7 + dateNumber) % 30),
            ),
          );
      const checkOut = absent
        ? null
        : new Date(
            Date.UTC(
              year,
              month,
              dateNumber,
              halfDay ? 14 : 18,
              15 + ((index * 5) % 30),
            ),
          );
      const totalMinutes =
        checkIn && checkOut
          ? Math.max(
              0,
              Math.round((checkOut.getTime() - checkIn.getTime()) / 60000),
            )
          : 0;
      await prisma.attendance.upsert({
        where: { employeeId_date: { employeeId: employee.id, date } },
        update: {},
        create: {
          companyId: company.id,
          employeeId: employee.id,
          date,
          checkIn,
          checkOut,
          totalMinutes,
          overtimeMinutes: Math.max(0, totalMinutes - 540),
          lateMinutes: checkIn ? Math.max(0, checkIn.getUTCMinutes() - 30) : 0,
          status: absent
            ? "ABSENT"
            : halfDay
              ? "HALF_DAY"
              : workFromHome
                ? "WORK_FROM_HOME"
                : "PRESENT",
          source: "SEED",
        },
      });
    }
  }

  const leaveTypeSeeds = [
    {
      name: "Casual Leave",
      code: "CL",
      color: "#10b981",
      annualAllowance: 12,
      isPaid: true,
    },
    {
      name: "Sick Leave",
      code: "SL",
      color: "#ef4444",
      annualAllowance: 10,
      isPaid: true,
      requiresDocument: true,
    },
    {
      name: "Earned Leave",
      code: "EL",
      color: "#3b82f6",
      annualAllowance: 15,
      isPaid: true,
    },
    {
      name: "Unpaid Leave",
      code: "UL",
      color: "#f97316",
      annualAllowance: 0,
      isPaid: false,
    },
    {
      name: "Maternity Leave",
      code: "ML",
      color: "#ec4899",
      annualAllowance: 180,
      isPaid: true,
    },
    {
      name: "Paternity Leave",
      code: "PL",
      color: "#8b5cf6",
      annualAllowance: 15,
      isPaid: true,
    },
    {
      name: "Work From Home",
      code: "WFH",
      color: "#06b6d4",
      annualAllowance: 24,
      isPaid: true,
    },
  ];
  const leaveTypes = [];
  for (const item of leaveTypeSeeds) {
    leaveTypes.push(
      await prisma.leaveType.upsert({
        where: { companyId_code: { companyId: company.id, code: item.code } },
        update: { ...item, isActive: true },
        create: { companyId: company.id, ...item },
      }),
    );
  }
  const leaveYear = current.getUTCFullYear();
  for (const employee of employees) {
    for (const leaveType of leaveTypes) {
      await prisma.leaveBalance.upsert({
        where: {
          employeeId_leaveTypeId_year: {
            employeeId: employee.id,
            leaveTypeId: leaveType.id,
            year: leaveYear,
          },
        },
        update: { allocated: leaveType.annualAllowance, used: 0, pending: 0 },
        create: {
          employeeId: employee.id,
          leaveTypeId: leaveType.id,
          year: leaveYear,
          allocated: leaveType.annualAllowance,
        },
      });
    }
  }
  await prisma.leaveRequest.deleteMany({
    where: { companyId: company.id, reason: { startsWith: "[SEED]" } },
  });
  const seededStatuses = ["PENDING", "APPROVED", "REJECTED"] as const;
  for (let index = 0; index < 15; index += 1) {
    const employee = employees[index % employees.length]!;
    const leaveType = leaveTypes[index % 4]!;
    const startDate = new Date(
      Date.UTC(leaveYear, (month + 10) % 12, 2 + index),
    );
    const status = seededStatuses[index % seededStatuses.length]!;
    const request = await prisma.leaveRequest.create({
      data: {
        companyId: company.id,
        employeeId: employee.id,
        leaveTypeId: leaveType.id,
        startDate,
        endDate: startDate,
        days: index % 5 === 0 ? 0.5 : 1,
        isHalfDay: index % 5 === 0,
        reason: `[SEED] ${index % 3 === 0 ? "Personal appointment" : index % 3 === 1 ? "Family commitment" : "Rest and recovery"}`,
        status,
        reviewedAt: status === "PENDING" ? null : new Date(),
        reviewerComment:
          status === "APPROVED"
            ? "Approved for demo"
            : status === "REJECTED"
              ? "Coverage required"
              : null,
      },
    });
    const balance = await prisma.leaveBalance.findUniqueOrThrow({
      where: {
        employeeId_leaveTypeId_year: {
          employeeId: employee.id,
          leaveTypeId: leaveType.id,
          year: leaveYear,
        },
      },
    });
    await prisma.leaveBalance.update({
      where: { id: balance.id },
      data:
        request.status === "PENDING"
          ? { pending: { increment: request.days } }
          : request.status === "APPROVED"
            ? { used: { increment: request.days } }
            : {},
    });
  }
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error: unknown) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
