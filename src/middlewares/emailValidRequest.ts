import { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { errorResponse } from "../utils/response";

// Zod schema for query validation
const querySchema = z.object({
  token: z.string().min(1, "Token is required"),
});

export const emailValidRequest = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // validate query params
    const result = querySchema.parse(req.query);

    // save token to request object (for controller)
    req.query.token = result.token;

    next();
  } catch (err: any) {
    return errorResponse(res, "Invalid request", err.errors || err.message, 400);
  }
};
