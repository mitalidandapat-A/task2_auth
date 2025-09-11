import { InstituteType } from "@prisma/client";
import multer from "multer";
import { Request, Response, NextFunction } from "express";
import { kycUpload } from "../config/multerConfig";
import { errorResponse } from "../utils/response";

import { TokenPayload } from "../config/index.d";
import { prisma } from "../db/client";

/**
 * Dynamically return required fields based on institute type
 */
export function getKycFields(type: InstituteType): multer.Field[] {
  if (type === "INDIVIDUAL_TUTOR") {
    return [
      { name: "tutorGovtId", maxCount: 1 },
      { name: "educationalCertificate", maxCount: 1 },
      { name: "tutorPhoto", maxCount: 1 },
      { name: "addressProof", maxCount: 1 },
    ];
  } else {
    return [
      { name: "instituteRegCertificate", maxCount: 1 },
      { name: "gstCertificate", maxCount: 1 },
      { name: "adminGovtId", maxCount: 1 },
      { name: "adminGovtPhoto", maxCount: 1 },
      { name: "establishmentProof", maxCount: 1 },
    ];
  }
}

/**
 * Ensure logged-in user can upload KYC only for their assigned instituteType
 */
export const checkInstituteType = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.decode as TokenPayload;
  const { instituteType } = req.query;

  console.log("🔍 User ID:", id);
  console.log("🔍 Institute type from query:", instituteType);

  const user = await prisma.admin.findUnique({
    where: { id },
    select: { instituteType: true },
  });

  console.log("✅ User assigned instituteType:", user?.instituteType);

  if (!user?.instituteType) {
    return errorResponse(res, "User institute type not found");
  }

  if (user.instituteType !== instituteType) {
    return errorResponse(
      res,
      `You are not authorized to upload KYC for '${instituteType}'. Your assigned institute type is '${user.instituteType}'.`
    );
  }

  // Force query to match DB value
  req.query.instituteType = user.instituteType;
  next();
};

/**
 * Dynamic multer middleware depending on instituteType
 */
export const dynamicUpload = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const type = req.query.instituteType as InstituteType;

  if (!type) {
    return errorResponse(res, "The institute type is missing");
  }

  console.log("📂 Expected KYC fields:", getKycFields(type));

  const upload = kycUpload.fields(getKycFields(type));

  upload(req, res, (error: any) => {
    if (error) {
      return errorResponse(res, error.message);
    }
    next();
  });
};

/**
 * Example role-based access control
 */
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { role } = req.decode as TokenPayload;
    if (!allowedRoles.includes(role || "")) {
      return errorResponse(res, `Access denied for role: ${role}`);
    }
    next();
  };
};
