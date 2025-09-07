import { Request, Response } from "express";
import prisma from "../db/client";
import { asyncWrapper } from "../utils/asyncWrapper";
import { successResponse, errorResponse } from "../utils/response";
import { hashPassword } from "../utils/hashPassword";
import { sendVerificationEmail } from "../utils/mailer"; 
import crypto from "crypto";
import { config } from "../config/env";
import { comparePassword } from "../utils/hashPassword";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/jwt";


/**
 * REGISTER new Admin/User
 */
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

  // 4. Create admin with verification fields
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

  // 5. Send verification email (✅ added)
  await sendVerificationEmail(admin.email, emailToken);

  console.log(
  `Verify email link: ${config.BASE_URL}${config.API_URL}/admin/verify-email?token=${emailToken}`
);


  // 6. Respond
  return successResponse(
    res,
    { id: admin.id, email: admin.email },
    "Registration successful. Please check your email for verification."
  );
});



/**
 * LOGIN
 */
export const login = asyncWrapper(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Find user
  const admin = await prisma.admin.findUnique({ where: { email } });
  if (!admin) return errorResponse(res, "Invalid email or password", 401);

  // Compare password
  const valid = await comparePassword(password, admin.password);
  if (!valid) return errorResponse(res, "Invalid email or password", 401);

  // Generate tokens
  const accessToken = generateAccessToken({ id: admin.id, role: admin.role });
  const refreshToken = generateRefreshToken({ id: admin.id, role: admin.role });

  return successResponse(
    res,
    { accessToken, refreshToken },
    "Login successful"
  );
});

/**
 * VERIFY EMAIL
 */
export const verifyEmail = asyncWrapper(async (req: Request, res: Response) => {
  // ✅ Accept token from query OR body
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





/**
 * VERIFY PHONE
 */
export const verifyPhone = asyncWrapper(async (req: Request, res: Response) => {
  const { code, phoneNumber } = req.body;

  const admin = await prisma.admin.findUnique({ where: { phoneNumber } });
  if (!admin) return errorResponse(res, "Admin not found", 404);

  if (admin.otpCode !== code) return errorResponse(res, "Invalid OTP", 400);
  if (!admin.otpExpiry || admin.otpExpiry < new Date())
    return errorResponse(res, "OTP expired", 400);
  if (admin.phoneVerified)
    return errorResponse(res, "Phone already verified", 400);

  await prisma.admin.update({
    where: { id: admin.id },
    data: {
      phoneVerified: true,
      otpCode: null, // clear OTP after use
      otpExpiry: null,
      otpAttempts: 0,
    },
  });

  return successResponse(res, {}, "Phone verified successfully");
});



//otp send console

export const sendOtp = asyncWrapper(async (req: Request, res: Response) => {
  const { phoneNumber } = req.body;

  const otp = (Math.floor(100000 + Math.random() * 900000)).toString();
  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  const admin = await prisma.admin.update({
    where: { phoneNumber },
    data: { otpCode: otp, otpExpiry },
  });

  console.log("Generated OTP:", otp);

  return successResponse(res, {}, "OTP sent successfully (check console)");
});
