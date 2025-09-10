import { Router } from "express";
const router = Router();
import { register, login, verifyEmail} from "../controllers/authController";
import { validateRequest } from "../middlewares/validateRequest";
import { sendOtpPhone,verifyPhone } from "../controllers/authController";
import { registerSchema, loginSchema } from "../schemas/adminSchema";
import { emailValidRequest } from "../middlewares/emailValidRequest";



// Register
router.post("/admin-register", validateRequest(registerSchema), register);

// Login
router.post("/admin-login", validateRequest(loginSchema), login);


// Verify Email
router.get("/verify-email", emailValidRequest, verifyEmail);

router.get("/send-otp", sendOtpPhone);
router.post("/phone", verifyPhone);






export default router;
