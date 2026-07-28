import { Router } from "express";
import { getApiRoot, getHealth } from "../controllers/system.controller.js";
import { authRouter } from "../modules/auth/auth.routes.js";
import { employeeRouter } from "../modules/employees/employee.routes.js";
import { organizationRouter } from "../modules/organization/organization.routes.js";
import { attendanceRouter } from "../modules/attendance/attendance.routes.js";
import { leaveRouter } from "../modules/leaves/leave.routes.js";

export const apiRouter = Router();

apiRouter.get("/", getApiRoot);
apiRouter.get("/health", getHealth);
apiRouter.use("/auth", authRouter);
apiRouter.use("/employees", employeeRouter);
apiRouter.use("/organization", organizationRouter);
apiRouter.use("/attendance", attendanceRouter);
apiRouter.use("/leaves", leaveRouter);
