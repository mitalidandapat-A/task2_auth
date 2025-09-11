import { Multer } from "multer";

declare global {
  namespace Express {
    export interface Request {
      files?: Record<string, Express.Multer.File[]>; // For multiple fields
      file?: Express.Multer.File; // For single file
    }
  }
}
