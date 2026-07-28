import type { NextFunction, Request, Response } from "express";
import { env } from "../../config/env.js";
import { sendSuccess } from "../../utils/api-response.js";
import { loginSchema } from "./auth.schemas.js";
import { authenticate, getUserByToken, signAccessToken, verifyAccessToken } from "./auth.service.js";

const cookieOptions = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 8 * 60 * 60 * 1000,
  path: "/",
};

export async function login(request: Request, response: Response, next: NextFunction) {
  try {
    const user = await authenticate(loginSchema.parse(request.body));
    response.cookie(env.COOKIE_NAME, signAccessToken(user), cookieOptions);
    return sendSuccess(response, 200, "Login successful", { user });
  } catch (error) {
    next(error);
  }
}

export async function getMe(request: Request, response: Response, next: NextFunction) {
  try {
    const token = request.cookies[env.COOKIE_NAME] as string;
    const user = await getUserByToken(verifyAccessToken(token));
    return sendSuccess(response, 200, "Session retrieved", { user });
  } catch (error) {
    next(error);
  }
}

export function logout(_request: Request, response: Response) {
  response.clearCookie(env.COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return sendSuccess(response, 200, "Logout successful", null);
}
