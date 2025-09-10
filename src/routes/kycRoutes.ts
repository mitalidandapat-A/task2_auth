// src/routes/kycRoutes.ts
import { Router, Request, Response, NextFunction } from "express";
import { updateKycDetails } from "../controllers/authController";
import { upload } from "../middlewares/multerConfig";
import { authMiddleware } from "../middlewares/authMiddleware"; 
import multer from "multer";

const router = Router();

router.post("/upload-kyc",authMiddleware,
  upload.fields([
    { name: "tutorGovtId", maxCount: 1 },
    { name: "educationalCertificate", maxCount: 1 },
    { name: "tutorPhoto", maxCount: 1 },
    { name: "addressProof", maxCount: 1 },
    { name: "instituteRegCertificate", maxCount: 1 },
    { name: "gstCertificate", maxCount: 1 },
    { name: "adminGovtId", maxCount: 1 },
    { name: "adminGovtPhoto", maxCount: 1 },
    { name: "establishmentProof", maxCount: 1 },
  ]),
  (req: Request, res: Response, next: NextFunction) => {
    const err = (req as any).fileValidationError;
    if (err) return res.status(400).json({ success: false, message: err });
    next();
  },
  updateKycDetails
);

router.use((err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ success: false, message: err.message });
  } else if (err) {
    return res.status(400).json({ success: false, message: err.message });
  }
  next();
});

export default router;
