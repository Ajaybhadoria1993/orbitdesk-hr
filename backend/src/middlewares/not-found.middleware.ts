import type { Request, Response } from "express";
import { sendError } from "../utils/api-response.js";

export function notFoundHandler(request: Request, response: Response) {
  return sendError(
    response,
    404,
    `Route ${request.method} ${request.originalUrl} was not found`,
  );
}
