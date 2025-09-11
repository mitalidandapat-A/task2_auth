import { Request, Response } from "express";
import { prisma } from "../db/client";
import { asyncWrapper } from "../utils/asyncWrapper";
import { successResponse, errorResponse, unauthorizedResponse } from "../utils/response";
import { hashPassword } from "../utils/hashPassword";
import { sendEmail, getVerificationEmailHtml } from "../utils/mailer"; 
import crypto from "crypto";
import { config } from "../config/env";
import { comparePassword } from "../utils/hashPassword";
import {generateAccessToken,generateRefreshToken} from "../utils/jwt";
import { AccountStatus } from "@prisma/client";
import { calculateProfileCompletion, getNextSteps } from "../utils/profileCompletion";
import { uploadCloudinary } from "../utils/cloudinary";
import { TokenPayload } from "../config/index.d";
import { } from "../types/express.d"
import fs from "fs/promises";
import { string } from "zod";
// Simple OTP generator function
function generateOtp(length: number = 6): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join('');

}




 //REGISTER new Admin/User
 
export const register = asyncWrapper(async (req: Request, res: Response) => {
  const {
    instituteName,
    instituteType,
    fullName,
    email,
    phoneNumber,
    instituteAddress,
    city,
    state,
    postalCode,
    password,
    acceptedTerms,
    acceptedPrivacy,
  } = req.body;

  // 1. Check if email already exists
  const existing = await prisma.admin.findUnique({ where: { email } });
  if (existing) return errorResponse(res, "Email already registered", 400);

  // 2. Hash password
  const hashedPassword = await hashPassword(password);

  // 3. Generate email verification token
  const emailToken = crypto.randomBytes(32).toString("hex");
  const verificationExpiry = new Date(Date.now() + 1000 * 60 * 60); // 1 hour

  // 4. Create admin
  const admin = await prisma.admin.create({
    data: {
      instituteName,
      instituteType,
      fullName,
      email,
      phoneNumber,
      instituteAddress,
      city,
      state,
      postalCode,
      password: hashedPassword,
      acceptedTerms,
      acceptedPrivacy,
      emailToken,
      verificationExpiry,
      emailVerified: false,
      phoneVerified: false,
    },
  });

  // 5. Send verification email
  const verificationLink = `${config.BASE_URL}${config.API_URL}/admin/verify-email?token=${emailToken}`;
  const plainText = `Please verify your email by visiting this link: ${verificationLink}`;
  const htmlBody = getVerificationEmailHtml(verificationLink);

  await sendEmail(admin.email, "Email Verification", plainText, htmlBody);

  console.log("Verify email link:", verificationLink);

  // 6. Respond
  return successResponse(
    res,
    { id: admin.id, email: admin.email },
    "Registration successful. Please check your email for verification."
  );
});

//LOGIN
 
export const login = async (req: Request, res: Response): Promise<Response> => {
  const { fullName, email, password } = req.body;

  // 1Check if fullName or email is provided
  if (!fullName && !email) {
    return unauthorizedResponse(res, "Username, Fullname or Email is required");
  }

  // Find user
  const validUser = await prisma.admin.findFirst({
    where: {
      OR: [{ fullName }, { email }],
    },
  });

  if (!validUser) {
    return unauthorizedResponse(res, "User not found");
  }

  // Compare password
  const isPasswordCorrect = await comparePassword(password, validUser.password);
  if (!isPasswordCorrect) {
    return unauthorizedResponse(res, "Invalid user credentials");
  }

  // Prepare logged user info
  const loggedUser = await prisma.admin.findFirst({
    where: { id: validUser.id },
    select: { id: true, fullName: true, email: true, role: true },
  });

  if (!loggedUser) {
    return unauthorizedResponse(res, "Admin not found");
  }

  // Generate tokens
  const jwtPayload = { id: loggedUser.id, email: loggedUser.email, role: loggedUser.role };
  const accessToken = generateAccessToken(jwtPayload);
  const refreshToken = generateRefreshToken(jwtPayload);

  // Save refresh token in DB
  await prisma.admin.update({
    where: { id: loggedUser.id },
    data: { refreshToken },
  });

  // Set cookies
  res.cookie("accessToken", accessToken, { httpOnly: true, secure: true, maxAge: 20 * 1000 });
  res.cookie("refreshToken", refreshToken, { httpOnly: true, secure: true, maxAge: 2 * 60 * 1000 });

  // Send response
  return successResponse(
    res,
    { email: loggedUser.email, _accessToken: accessToken, _refreshToken: refreshToken },
    `${loggedUser.fullName} is logged in successfully`
  );
};

 //VERIFY EMAIL

export const verifyEmail = asyncWrapper(async (req: Request, res: Response) => {
  //  Accept token from query OR body
  const token: string | undefined = req.query?.token
    ? String(req.query.token)
    : req.body?.token;

  console.log("TOKEN RECEIVED:", token);

  if (!token) return errorResponse(res, "Token is required", 400);

  // 1. Find admin with matching token
  const admin = await prisma.admin.findFirst({
    where: { emailToken: token },
  });

  if (!admin) return errorResponse(res, "Invalid token", 400);
  if (!admin.verificationExpiry || admin.verificationExpiry < new Date())
    return errorResponse(res, "Token expired", 400);
  if (admin.emailVerified)
    return errorResponse(res, "Email already verified", 400);

  // 2. Update admin as verified
  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      emailVerified: true,
      emailToken: null,
      verificationExpiry: null,
    },
  });

  return successResponse(res, {}, "Email verified successfully");
});


// create OTP - SEND console log used

const initiateOtp = async (phoneNumber: string) => {
  const otp = generateOtp();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes expiry

  // Update admin with OTP and reset attempts
  await prisma.admin.update({
    where: { phoneNumber },
    data: {
      otpCode: otp,
      otpExpiry,
      otpAttempts: 0,
    },
  });

  console.log(`Generated OTP for ${phoneNumber}: ${otp}`);
  return otp;
};

// SEND OTP - PHONE

export const sendOtpPhone = asyncWrapper(async (req: Request, res: Response) => {
  // Normalize phone number: trim spaces
  let phoneNumber = String(req.query.phoneNumber || "").trim();
  phoneNumber = phoneNumber.startsWith("+") ? phoneNumber : "+91" + phoneNumber;

  if (!phoneNumber) return errorResponse(res, "Phone number is required");

  const admin = await prisma.admin.findUnique({ where: { phoneNumber } });
  if (!admin) return unauthorizedResponse(res, "User not found");

  if (admin.phoneVerified) return successResponse(res, "Phone already verified");
   await initiateOtp(phoneNumber);

  return successResponse(res, "OTP sent successfully (check console)");
});


// VERIFY PHONE 
 export const verifyPhone = asyncWrapper(async (req: Request, res: Response) => {
  const { phoneNumber, otp } = req.query as { phoneNumber: string; otp: string };

  if (!phoneNumber || !otp) return errorResponse(res, "Phone number and OTP are required");

  const normalizedPhone = phoneNumber.startsWith("+") ? phoneNumber : "+91" + phoneNumber;

  const admin = await prisma.admin.findUnique({ where: { phoneNumber: normalizedPhone } });
  if (!admin) return unauthorizedResponse(res, "User not found");

  if (admin.phoneVerified) {
    return successResponse(res, "Phone already verified");
  }
  if (!admin.otpExpiry || new Date() > admin.otpExpiry) {
    return errorResponse(res, "OTP expired. Please request a new one.");
  }
  if (admin.otpCode !== otp) {
    const attempts = admin.otpAttempts + 1;

    if (attempts >= 3) {
      await prisma.admin.update({
        where: { phoneNumber: normalizedPhone },
        data: {
          accountStatus: "BLOCKED", 
          otpAttempts: attempts,
        },
      });
      return errorResponse(res, "Too many failed attempts. Account blocked.");
    }
    await prisma.admin.update({
      where: { phoneNumber: normalizedPhone },
      data: { otpAttempts: attempts },
    });

    return errorResponse(res, `Invalid OTP. You have ${3 - attempts} attempts left.`);
  }
  await prisma.admin.update({
    where: { phoneNumber: normalizedPhone },
    data: {
      phoneVerified: true,
      accountStatus: "PHONE_VERIFIED",
      otpCode: null,
      otpExpiry: null,
      otpAttempts: 0,
    },
  });

  return successResponse(res, "Phone verified successfully");
});





export const updateKycDetails = asyncWrapper(async (req: Request, res: Response) => {
  const { uid } = req.decode as TokenPayload;
  console.log("The user id is:", uid);

  const { instituteType } = req.query;
  if (!instituteType) {
    return errorResponse(res, "Institute type is missing");
  }

  // ✅ check admin exists
  const admin = await prisma.admin.findUnique({
    where: { id: uid },
    select: { id: true, instituteType: true },
  });

  if (!admin) {
    return errorResponse(res, "Admin not found");
  }

  // ✅ enforce matching instituteType
  if (admin.instituteType !== instituteType) {
    return errorResponse(
      res,
      `You are not authorized to upload KYC for '${instituteType}'. Your assigned institute type is '${admin.instituteType}'.`
    );
  }

  // ✅ multer uploaded files
  const files = req.files as Record <string, Express.Multer.File[] >;
  if (!files || Object.keys(files).length === 0) {
    return errorResponse(res, "No KYC documents uploaded");
  }

  const savedDocs = [];

  for (const [docType, fileArray] of Object.entries(files)) {
    const file = fileArray[0];
    if (!file) continue;

    try {
      // Upload to cloudinary
      const uploaded = await uploadCloudinary(file.path);

      // Delete local file
      await fs.unlink(file.path);

      // Save in DB (upsert: replace if docType already exists)
      const savedDoc = await prisma.kycDocument.upsert  ({
        where: {
          adminId_docType_unique : { adminId: uid , docType  }  , // ✅ create compound unique index
        },
        update : {
          cloudUrl: uploaded?.url || null,
          mimeType: file.mimetype,
          size: file.size,
          uploadedAt: new Date(),
        },
        create: {
          adminId: uid,
          docType,
          filePath: file.path,
          cloudUrl: uploaded?.url || null,
          mimeType: file.mimetype,
          size: file.size,
        },
      });

      savedDocs.push(savedDoc);
    } catch (err) {
      console.error(`Failed to process ${docType}`, err);
    }
  }

  console.log("Saved KYC docs:", savedDocs);

  return successResponse(res, "KYC documents uploaded successfully", savedDocs as any);
});



