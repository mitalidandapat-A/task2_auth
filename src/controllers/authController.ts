import { Request, Response } from "express";
import prisma from "../db/client";
import { asyncWrapper } from "../utils/asyncWrapper";
import { successResponse, errorResponse, unauthorizedResponse } from "../utils/response";
import { hashPassword } from "../utils/hashPassword";
import { sendEmail, getVerificationEmailHtml } from "../utils/mailer"; 
import crypto from "crypto";
import { config } from "../config/env";
import { comparePassword } from "../utils/hashPassword";
import {generateAccessToken,generateRefreshToken} from "../utils/jwt";
import { AccountStatus } from "@prisma/client";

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

  if (admin.accountStatus === AccountStatus.BLOCKED) {
    return errorResponse(res, "User account is blocked");
  }

  if (admin.phoneVerified) return successResponse(res, "Phone already verified");
   await initiateOtp(phoneNumber);

  return successResponse(res, "OTP sent successfully (check console)");
});


// VERIFY PHONE 
 export const verifyPhone = asyncWrapper(async (req: Request, res: Response) => {
  const phoneNumber = String(req.query.phoneNumber);
  const code = String(req.query.code);

  if (!phoneNumber || !code) {
    return errorResponse(res, "Phone number and OTP code are required", 400);
  }

  const user = await prisma.admin.findUnique({ where: { phoneNumber } });
  if (!user) return unauthorizedResponse(res, "User not found");

  if (user.otpCode !== code) return errorResponse(res, "Invalid OTP", 400);
  if (!user.otpExpiry || user.otpExpiry < new Date()) return errorResponse(res, "OTP expired", 400);
  if (user.phoneVerified) return successResponse(res, "Phone already verified");

  await prisma.admin.update({
    where: { phoneNumber },
    data: {
      phoneVerified: true,
      otpCode: null,
      otpExpiry: null,
    },
  });

  return successResponse(res, "Phone verified successfully");
});



















