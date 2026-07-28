import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { sendSuccess } from "../../utils/api-response.js";
import {
  leaveApplySchema,
  leaveListSchema,
  leaveReviewSchema,
} from "./leave.schemas.js";
import {
  applyLeave,
  cancelLeave,
  listLeaves,
  reviewLeave,
} from "./leave.service.js";

export async function index(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Leave workspace retrieved",
      await listLeaves(request.auth!, leaveListSchema.parse(request.query)),
    );
  } catch (error) {
    next(error);
  }
}
export async function apply(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      201,
      "Leave request submitted",
      await applyLeave(request.auth!, leaveApplySchema.parse(request.body)),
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
      "Leave request reviewed",
      await reviewLeave(
        request.auth!,
        z.uuid().parse(request.params.id),
        leaveReviewSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function cancel(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Leave request cancelled",
      await cancelLeave(request.auth!, z.uuid().parse(request.params.id)),
    );
  } catch (error) {
    next(error);
  }
}
