import type { NextFunction, Request, Response } from "express";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/app-error.js";
import { verifyAccessToken } from "./auth.service.js";
import type { RoleKey } from "./auth.types.js";

export function requireAuth(request: Request, _response: Response, next: NextFunction) {
  try {
    const token = request.cookies[env.COOKIE_NAME] as string | undefined;
    if (!token) throw new AppError("Authentication is required", 401);
    request.auth = verifyAccessToken(token);
    next();
  } catch (error) {
    next(error);
  }
}

export function allowRoles(...roles: RoleKey[]) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.auth || !roles.includes(request.auth.role)) {
      return next(new AppError("You do not have permission to access this resource", 403));
    }
    return next();
  };
}
