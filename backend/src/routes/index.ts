import { Router } from "express";
import {
  getApiRoot,
  getHealth,
} from "../controllers/system.controller.js";
import { authRouter } from "../modules/auth/auth.routes.js";

export const apiRouter = Router();

apiRouter.get("/", getApiRoot);
apiRouter.get("/health", getHealth);
apiRouter.use("/auth", authRouter);
