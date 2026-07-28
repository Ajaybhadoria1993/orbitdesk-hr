import type { Response } from "express";

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export function sendSuccess<T>(
  response: Response,
  statusCode: number,
  message: string,
  data: T,
) {
  return response.status(statusCode).json({
    success: true as const,
    message,
    data,
  });
}

export function sendError(
  response: Response,
  statusCode: number,
  message: string,
  errors: ApiErrorDetail[] = [],
) {
  return response.status(statusCode).json({
    success: false as const,
    message,
    errors,
  });
}
