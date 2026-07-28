import type { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { sendSuccess } from "../../utils/api-response.js";
import { departmentSchema, designationSchema } from "./organization.schemas.js";
import {
  createDepartment,
  createDesignation,
  deleteDepartment,
  deleteDesignation,
  listOrganization,
  updateDepartment,
  updateDesignation,
} from "./organization.service.js";

const routeId = (request: Request) => z.uuid().parse(request.params.id);

export async function index(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Organization structure retrieved",
      await listOrganization(request.auth!),
    );
  } catch (error) {
    next(error);
  }
}

export async function storeDepartment(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      201,
      "Department created",
      await createDepartment(
        request.auth!,
        departmentSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function patchDepartment(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Department updated",
      await updateDepartment(
        request.auth!,
        routeId(request),
        departmentSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function destroyDepartment(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await deleteDepartment(request.auth!, routeId(request));
    sendSuccess(response, 200, "Department deleted", null);
  } catch (error) {
    next(error);
  }
}

export async function storeDesignation(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      201,
      "Designation created",
      await createDesignation(
        request.auth!,
        designationSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function patchDesignation(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Designation updated",
      await updateDesignation(
        request.auth!,
        routeId(request),
        designationSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}

export async function destroyDesignation(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await deleteDesignation(request.auth!, routeId(request));
    sendSuccess(response, 200, "Designation deleted", null);
  } catch (error) {
    next(error);
  }
}
