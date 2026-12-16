import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
} from "../utils/validator.js";
import {
  getSmtpConfig,
  sendPasswordResetEmail,
} from "../utils/passwordResetEmail.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  deletePasswordResetToken,
  findByEmail,
  findById,
  hasValidPasswordResetToken,
  resetPasswordWithToken,
  savePasswordResetToken,
} from "../models/userModel.js";

export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const name = req.body.name.trim();
  const email = req.body.email.trim().toLowerCase();
  const existing = await findByEmail(email);
  if (existing) {
    throw new AppError("Email already registered", 409);
  }
  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const user = await createUser(name, email, passwordHash);
  res.status(201).json({ message: "Registered successfully", user });
}

export async function forgotPassword(req, res) {
  const error = validateForgotPassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const smtpConfig = getSmtpConfig();
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  if (user) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await savePasswordResetToken(user.id, tokenHash, expiresAt);
    const resetUrl = new URL("/reset-password", smtpConfig.clientUrl);
    resetUrl.searchParams.set("token", token);

    try {
      await sendPasswordResetEmail(smtpConfig, email, resetUrl.toString());
    } catch (deliveryError) {
      await deletePasswordResetToken(tokenHash);
      console.error(
        "Password reset email delivery failed:",
        deliveryError.message,
      );
      throw new AppError(
        "Unable to send the reset email. Please try again later.",
        503,
      );
    }
  }

  res.json({
    message: "If an account exists for that email, a reset link has been sent.",
  });
}

export async function resetPassword(req, res) {
  const error = validateResetPassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const tokenHash = createHash("sha256").update(req.body.token).digest("hex");
  if (!(await hasValidPasswordResetToken(tokenHash))) {
    throw new AppError("This reset link is invalid or expired", 400);
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const updated = await resetPasswordWithToken(tokenHash, passwordHash);
  if (!updated) {
    throw new AppError("This reset link is invalid or expired", 400);
  }

  res.json({ message: "Password updated successfully" });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) {
    throw new AppError(error, 400);
  }
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  const passwordMatches = user
    ? await bcrypt.compare(req.body.password, user.password_hash)
    : false;
  if (!user || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }
  const token = signToken(user.id);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}
export async function me(req, res) {
  const user = await findById(req.userId);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }
  res.json({ user });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out successfully" });
}
