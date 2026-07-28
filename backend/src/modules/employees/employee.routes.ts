import { Router } from "express";
import { allowRoles, requireAuth } from "../auth/auth.middleware.js";
import {
  destroy,
  index,
  options,
  show,
  status,
  store,
  update,
} from "./employee.controller.js";

export const employeeRouter = Router();
employeeRouter.use(requireAuth);
employeeRouter.get("/options", options);
employeeRouter.get("/", index);
employeeRouter.get("/:id", show);
employeeRouter.post("/", allowRoles("SUPER_ADMIN", "HR_ADMIN"), store);
employeeRouter.put("/:id", allowRoles("SUPER_ADMIN", "HR_ADMIN"), update);
employeeRouter.patch(
  "/:id/status",
  allowRoles("SUPER_ADMIN", "HR_ADMIN"),
  status,
);
employeeRouter.delete("/:id", allowRoles("SUPER_ADMIN", "HR_ADMIN"), destroy);
