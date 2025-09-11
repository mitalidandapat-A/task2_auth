// src/config/multerConfig.ts
import multer from "multer";
import path from "path";
import fs from "fs";
import { Request } from "express";
import { InstituteType } from "@prisma/client";
import { TokenPayload } from "../config/index.d";

// Storage config
const storage = multer.diskStorage({
  destination: (req: Request, file, cb) => {
    try {
      const instituteType =
        typeof req.query.instituteType === "string"
          ? req.query.instituteType
          : "UNKNOWN";

      // ✅ attach adminId from authMiddleware (req.user?.id set earlier)
      const adminId = (req as any).user?.id || "anonymous";

      // Upload path => /uploads/kyc/{instituteType}/{adminId}
      const folderPath = path.join(
        __dirname,
        "..",
        "..",
        "uploads",
        "kyc",
        instituteType,
        adminId
      );

      // create folder recursively if not exists
      fs.mkdirSync(folderPath, { recursive: true });

      cb(null, folderPath);
    } catch (err) {
      cb(err as Error, "");
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// Multer setup
export const kycUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/png", "image/jpeg", "application/pdf"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb((new Error as any)("Only jpeg, jpg, png images are allowed"), false);
    }
  },
});
