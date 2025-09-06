// src/middlewares/validateRequest.ts
import { ZodObject } from "zod";
import { Request, Response, NextFunction } from "express";

export const validateRequest =
  (schema: ZodObject) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({ body: req.body }); // ✅ matches your schema
      next();
    } catch (err: any) {
      return res.status(400).json({
        success: false,
        errors: err.errors || err,
      });
    }
  };
