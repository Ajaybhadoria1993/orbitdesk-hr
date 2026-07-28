import { Router } from "express";
import { allowRoles, requireAuth } from "../auth/auth.middleware.js";
import {
  checkIn,
  checkOut,
  correction,
  index,
  review,
  upsert,
} from "./attendance.controller.js";

export const attendanceRouter = Router();
attendanceRouter.use(requireAuth);
attendanceRouter.get("/", index);
attendanceRouter.post("/check-in", checkIn);
attendanceRouter.post("/check-out", checkOut);
attendanceRouter.put("/", allowRoles("SUPER_ADMIN", "HR_ADMIN"), upsert);
attendanceRouter.post("/corrections", correction);
attendanceRouter.patch(
  "/corrections/:id",
  allowRoles("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  review,
);
