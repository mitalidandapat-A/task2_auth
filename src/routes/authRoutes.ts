import { Router } from "express";
import { register, login, verifyEmail, verifyPhone } from "../controllers/authController";
import { validateRequest } from "../middlewares/validateRequest";
import { sendOtp } from "../controllers/authController";
import { registerSchema, loginSchema,verifyEmailSchema,verifyPhoneSchema } from "../schemas/adminSchema";

// in controller
const router = Router();

// Register
router.post("/register", validateRequest(registerSchema), register);

// Login
router.post("/login", validateRequest(loginSchema), login);

// Verify Email
router.post("/verify-email", validateRequest(verifyEmailSchema), verifyEmail);

// Verify Phone
router.post("/send-otp", sendOtp);
router.post("/verify-phone", validateRequest(verifyPhoneSchema), verifyPhone);

export default router;
