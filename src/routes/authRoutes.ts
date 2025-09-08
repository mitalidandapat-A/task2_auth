import { Router } from "express";
const router = Router();
import { register, login, verifyEmail, verifyPhone } from "../controllers/authController";
import { validateRequest } from "../middlewares/validateRequest";
import { sendOtpPhone } from "../controllers/authController";
import { registerSchema, loginSchema } from "../schemas/adminSchema";
import { emailValidRequest } from "../middlewares/emailValidRequest";
import { phoneValidRequest } from "../middlewares/phoneValidRequest";

// Register
router.post("/admin-register", validateRequest(registerSchema), register);

// Login
router.post("/admin-login", validateRequest(loginSchema), login);


// Verify Email
router.get("/verify-email", emailValidRequest, verifyEmail);

// Verify Phone
router.post("/send-otp", sendOtpPhone);
router.post("/verify-phone", phoneValidRequest, verifyPhone);

export default router;
