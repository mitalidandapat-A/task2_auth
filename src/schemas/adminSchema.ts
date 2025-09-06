import { z } from "zod";

/* ================================
   Register (Admin) Schema
================================ */
export const registerSchema = z.object({
  body: z.object({
    instituteName: z
      .string()
      .min(3, "Institute name must be at least 3 characters"),
    instituteType: z.enum([
      "COACHING_CENTER",
      "EDUCATIONAL_INSTITUTE",
      "CORPORATE_TRAINING",
      "INDIVIDUAL_TUTOR",
    ]),
    fullName: z.string().min(3, "Full name must be at least 3 characters"),
    email: z.string().email("Invalid email address"),
    phoneNumber: z
      .string()
      .regex(
        /^\+[1-9]\d{1,14}$/,
        "Phone must be in E.164 format (e.g. +919876543210)"
      ),
    instituteAddress: z
      .string()
      .min(5, "Address must be at least 5 characters"),
    city: z.string().min(2, "City is required"),
    state: z.string().min(2, "State is required"),
    postalCode: z.string().min(4, "Postal code must be at least 4 characters"),
    password: z.string().min(6, "Password must be at least 6 characters"),
  }),
});
export type RegisterSchema = z.infer<typeof registerSchema>["body"];

/* ================================
   Login Schema
================================ */
export const loginSchema = z.object({
  body: z.object({
    email: z.string().email({ message: "Invalid email" }),
    password: z
      .string()
      .min(6, { message: "Password must be at least 6 characters" }),
  }),
});
export type LoginSchema = z.infer<typeof loginSchema>["body"];

/* ================================
   Verify Email Schema
================================ */
export const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(10, "Invalid token"),
  }),
});
export type VerifyEmailSchema = z.infer<typeof verifyEmailSchema>["body"];

/* ================================
   Verify Phone Schema
================================ */
export const verifyPhoneSchema = z.object({
  body: z.object({
    phoneNumber: z.string().min(10, "Invalid phone number"),
    code: z.string().min(4, "Invalid OTP"),
  }),
});
export type VerifyPhoneSchema = z.infer<typeof verifyPhoneSchema>["body"];
