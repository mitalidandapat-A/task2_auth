import { ZodObject } from "zod";
import { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/response";

export const validateRequest = (schema: ZodObject) => (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
      headers: req.headers, // ✅ include headers here
    });
    next();
  } catch (err: any) {
    return errorResponse(res, err, 400);
  }
};
