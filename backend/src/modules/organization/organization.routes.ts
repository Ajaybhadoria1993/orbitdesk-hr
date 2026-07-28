import { Router } from "express";
import { allowRoles, requireAuth } from "../auth/auth.middleware.js";
import {
  destroyDepartment,
  destroyDesignation,
  index,
  patchDepartment,
  patchDesignation,
  storeDepartment,
  storeDesignation,
} from "./organization.controller.js";

export const organizationRouter = Router();
organizationRouter.use(requireAuth);
organizationRouter.get("/", index);
organizationRouter.post(
  "/departments",
  allowRoles("SUPER_ADMIN", "HR_ADMIN"),
  storeDepartment,
);
organizationRouter.put(
  "/departments/:id",
  allowRoles("SUPER_ADMIN", "HR_ADMIN"),
  patchDepartment,
);
organizationRouter.delete(
  "/departments/:id",
  allowRoles("SUPER_ADMIN", "HR_ADMIN"),
  destroyDepartment,
);
organizationRouter.post(
  "/designations",
  allowRoles("SUPER_ADMIN", "HR_ADMIN"),
  storeDesignation,
);
organizationRouter.put(
  "/designations/:id",
  allowRoles("SUPER_ADMIN", "HR_ADMIN"),
  patchDesignation,
);
organizationRouter.delete(
  "/designations/:id",
  allowRoles("SUPER_ADMIN", "HR_ADMIN"),
  destroyDesignation,
);
