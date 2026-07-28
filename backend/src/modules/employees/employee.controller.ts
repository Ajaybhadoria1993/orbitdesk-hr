import type { NextFunction, Request, Response } from "express";
import { sendSuccess } from "../../utils/api-response.js";
import {
  employeeCreateSchema,
  employeeListSchema,
  employeeStatusSchema,
  employeeUpdateSchema,
} from "./employee.schemas.js";
import {
  archiveEmployee,
  createEmployee,
  getEmployee,
  getEmployeeOptions,
  listEmployees,
  updateEmployee,
} from "./employee.service.js";
import { z } from "zod";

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
      "Employees retrieved",
      await listEmployees(
        request.auth!,
        employeeListSchema.parse(request.query),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function options(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Employee options retrieved",
      await getEmployeeOptions(request.auth!),
    );
  } catch (error) {
    next(error);
  }
}
export async function show(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Employee retrieved",
      await getEmployee(request.auth!, routeId(request)),
    );
  } catch (error) {
    next(error);
  }
}
export async function store(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      201,
      "Employee created",
      await createEmployee(
        request.auth!,
        employeeCreateSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function update(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Employee updated",
      await updateEmployee(
        request.auth!,
        routeId(request),
        employeeUpdateSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function status(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    sendSuccess(
      response,
      200,
      "Employee status updated",
      await updateEmployee(
        request.auth!,
        routeId(request),
        employeeStatusSchema.parse(request.body),
      ),
    );
  } catch (error) {
    next(error);
  }
}
export async function destroy(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    await archiveEmployee(request.auth!, routeId(request));
    sendSuccess(response, 200, "Employee deleted", null);
  } catch (error) {
    next(error);
  }
}
