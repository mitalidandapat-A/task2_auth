// middleware/phoneValidRequest.ts
import { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/response";

// Query parameter validation middleware
export const phoneValidRequest = (req: Request, res: Response, next: NextFunction) => {
  const phoneNumber = req.query.phoneNumber;
  const code = req.query.code;

  if (!phoneNumber || typeof phoneNumber !== "string" || phoneNumber.length < 10) {
    return errorResponse(res, "Invalid or missing phone number", 400);
  }

  if (!code || typeof code !== "string" || code.length < 4) {
    return errorResponse(res, "Invalid or missing OTP code", 400);
  }

  next();
};
