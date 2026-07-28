import { Router } from "express";
import { allowRoles, requireAuth } from "../auth/auth.middleware.js";
import { apply, cancel, index, review } from "./leave.controller.js";

export const leaveRouter = Router();
leaveRouter.use(requireAuth);
leaveRouter.get("/", index);
leaveRouter.post("/", apply);
leaveRouter.patch(
  "/:id/review",
  allowRoles("SUPER_ADMIN", "HR_ADMIN", "MANAGER"),
  review,
);
leaveRouter.patch("/:id/cancel", cancel);
