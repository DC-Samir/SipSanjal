import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import {
  forgotPassword,
  login,
  logout,
  me,
  register,
  resendResetOtp,
  resetPassword,
  verifyResetOtp,
} from "../controllers/authController.js";
import {protect} from "../middleware/authMiddleware.js";
const router = Router();
const passwordRecoveryRequestLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many password recovery requests. Please try again later.",
  },
});
const passwordRecoveryVerificationLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Too many verification attempts. Please try again later.",
  },
});

router.post("/register", register);
router.post("/login",login);
router.post("/forgot-password", passwordRecoveryRequestLimit, forgotPassword);
router.post(
  "/verify-reset-otp",
  passwordRecoveryVerificationLimit,
  verifyResetOtp,
);
router.post(
  "/resend-reset-otp",
  passwordRecoveryRequestLimit,
  resendResetOtp,
);
router.post("/reset-password", resetPassword);

router.post("/logout", logout);
router.get("/me", protect, me)

export default router;
