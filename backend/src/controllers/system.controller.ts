import type { Request, Response } from "express";
import { sendSuccess } from "../utils/api-response.js";

export function getApiRoot(_request: Request, response: Response) {
  return sendSuccess(response, 200, "Welcome to the OrbitDesk API", {
    name: "OrbitDesk API",
    version: "v1",
    documentation: null,
  });
}

export function getHealth(_request: Request, response: Response) {
  return sendSuccess(response, 200, "OrbitDesk API is healthy", {
    status: "healthy",
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV ?? "development",
  });
}
