import { ZodObject } from "zod";
import { Request, Response, NextFunction } from "express";

// Simple error response helper
function errorResponse(res: Response, message: string, status: number) {
  return res.status(status).json({ error: message });
}

export const validateRequest = (schema: ZodObject<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
        headers: req.headers,
      });
      next();
    } catch (err: any) {
      return errorResponse(res, err.message || "Validation error", 400);
    }
  };
};
