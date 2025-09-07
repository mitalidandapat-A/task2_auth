import { Router } from "express";
const router = Router();
import { register, login, verifyEmail, verifyPhone } from "../controllers/authController";
import { validateRequest } from "../middlewares/validateRequest";
import { sendOtp } from "../controllers/authController";
import { registerSchema, loginSchema,verifyPhoneSchema } from "../schemas/adminSchema";
import { emailValidRequest } from "../middlewares/emailValidRequest";


// Register
router.post("/admin-register", validateRequest(registerSchema), register);

// Login
router.post("/admin-login", validateRequest(loginSchema), login);

// Verify Email
router.post("/verify-email", emailValidRequest, verifyEmail);

// Verify Phone
router.post("/send-otp", sendOtp);
router.post("/verify-phone", validateRequest(verifyPhoneSchema), verifyPhone);

export default router;
