import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { sendSuccess } from "../../utils/api-response.js";
import {
  attendanceListSchema,
  attendanceUpsertSchema,
  correctionReviewSchema,
  correctionSchema,
} from "./attendance.schemas.js";
import {
  listAttendance,
  punch,
  requestCorrection,
  reviewCorrection,
  upsertAttendance,
} from "./attendance.service.js";

export async function index(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Attendance retrieved",
      await listAttendance(
        request.auth!,
        attendanceListSchema.parse(request.query),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function upsert(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Attendance saved",
      await upsertAttendance(
        request.auth!,
        attendanceUpsertSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function checkIn(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Checked in successfully",
      await punch(request.auth!, "in"),
    );
  } catch (error) {
    next(error);
  }
}
export async function checkOut(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Checked out successfully",
      await punch(request.auth!, "out"),
    );
  } catch (error) {
    next(error);
  }
}
export async function correction(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      201,
      "Correction request submitted",
      await requestCorrection(
        request.auth!,
        correctionSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function review(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Correction request reviewed",
      await reviewCorrection(
        request.auth!,
        z.uuid().parse(request.params.id),
        correctionReviewSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}
