import {
  createHash,
  createHmac,
  randomBytes,
  randomInt,
} from "node:crypto";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import {
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetOtp,
  validateResetPassword,
} from "../utils/validator.js";
import {
  getSmtpConfig,
  sendPasswordResetOtpEmail,
  verifySmtpConnection,
} from "../utils/passwordResetEmail.js";
import {
  signToken,
  COOKIE_NAME,
  cookieOptions,
  clearCookieOptions,
} from "../utils/token.js";
import {
  createUser,
  deletePasswordResetOtp,
  findByEmail,
  findById,
  hasValidOtpResetAuthorization,
  issuePasswordResetOtp,
  resetPasswordWithOtpAuthorization,
  verifyPasswordResetOtp,
} from "../models/userModel.js";

const RESET_OTP_COOLDOWN_SECONDS = 60;
const RESET_OTP_TTL_SECONDS = 5 * 60;
const RESET_AUTHORIZATION_TTL_SECONDS = 10 * 60;
const RESET_REQUEST_MESSAGE =
  "If an account exists for that email, a password reset code will be sent shortly.";
const INVALID_RESET_OTP_MESSAGE = "The reset code is invalid or expired";

function getResetOtpSecret() {
  if (!process.env.JWT_SECRET) {
    throw new AppError(
      "Password reset is not configured. Contact the site administrator.",
      503,
    );
  }
  return process.env.JWT_SECRET;
}

function hashResetOtp(userId, otp, secret) {
  return createHmac("sha256", secret)
    .update(`${userId}:${otp}`)
    .digest("hex");
}

async function sendResetOtp(email) {
  const smtpConfig = getSmtpConfig();
  const otpSecret = getResetOtpSecret();
  try {
    await verifySmtpConnection(smtpConfig);
  } catch (verificationError) {
    console.error(
      "Password reset SMTP verification failed:",
      verificationError?.code || "unknown error",
    );
    throw new AppError(
      "Password reset email is unavailable. Contact the site administrator.",
      503,
    );
  }

  const user = await findByEmail(email);
  if (!user) {
    return;
  }

  const otp = randomInt(0, 1_000_000).toString().padStart(6, "0");
  const otpHash = hashResetOtp(user.id, otp, otpSecret);
  const issued = await issuePasswordResetOtp(
    user.id,
    otpHash,
    RESET_OTP_TTL_SECONDS,
    RESET_OTP_COOLDOWN_SECONDS,
  );
  if (!issued) {
    return;
  }

  try {
    await sendPasswordResetOtpEmail(smtpConfig, email, otp);
  } catch (deliveryError) {
    await deletePasswordResetOtp(user.id, otpHash);
    console.error(
      "Password reset OTP email delivery failed:",
      deliveryError?.code || "unknown error",
    );
  }
}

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
  let user;
  try {
    user = await createUser(
      name,
      email,
      passwordHash,
      req.body.profileType,
      req.body.termsAccepted,
    );
  } catch (error) {
    if (error.code === "23505") {
      throw new AppError("Email already registered", 409);
    }
    throw error;
  }
  // Start the session with the same cookie settings as login so photo onboarding can begin.
  const token = signToken(user.id, user.role);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.status(201).json({ message: "Registered successfully", user });
}

export async function forgotPassword(req, res) {
  const error = validateForgotPassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  await sendResetOtp(email);
  res.json({
    message: RESET_REQUEST_MESSAGE,
    resendAfterSeconds: RESET_OTP_COOLDOWN_SECONDS,
  });
}

export async function resendResetOtp(req, res) {
  const error = validateForgotPassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const email = req.body.email.trim().toLowerCase();
  await sendResetOtp(email);
  res.json({
    message: RESET_REQUEST_MESSAGE,
    resendAfterSeconds: RESET_OTP_COOLDOWN_SECONDS,
  });
}

export async function verifyResetOtp(req, res) {
  const error = validateResetOtp(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const otpSecret = getResetOtpSecret();
  const email = req.body.email.trim().toLowerCase();
  const user = await findByEmail(email);
  if (!user) {
    throw new AppError(INVALID_RESET_OTP_MESSAGE, 400);
  }

  const otpHash = hashResetOtp(user.id, req.body.otp, otpSecret);
  const resetAuthorization = randomBytes(32).toString("hex");
  const resetTokenHash = createHash("sha256")
    .update(resetAuthorization)
    .digest("hex");
  const verified = await verifyPasswordResetOtp(
    user.id,
    otpHash,
    resetTokenHash,
    RESET_AUTHORIZATION_TTL_SECONDS,
  );
  if (!verified) {
    throw new AppError(INVALID_RESET_OTP_MESSAGE, 400);
  }

  res.json({
    message: "Reset code verified. Choose a new password.",
    resetAuthorization,
    expiresInSeconds: RESET_AUTHORIZATION_TTL_SECONDS,
  });
}

export async function resetPassword(req, res) {
  const error = validateResetPassword(req.body);
  if (error) {
    throw new AppError(error, 400);
  }

  const resetTokenHash = createHash("sha256")
    .update(req.body.resetAuthorization)
    .digest("hex");
  if (!(await hasValidOtpResetAuthorization(resetTokenHash))) {
    throw new AppError(
      "The password reset authorization is invalid or expired",
      400,
    );
  }

  const passwordHash = await bcrypt.hash(req.body.password, 10);
  const updated = await resetPasswordWithOtpAuthorization(
    resetTokenHash,
    passwordHash,
  );
  if (!updated) {
    throw new AppError(
      "The password reset authorization is invalid or expired",
      400,
    );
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
  const token = signToken(user.id, user.role);
  res.cookie(COOKIE_NAME, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile_type: user.profile_type,
      created_at: user.created_at,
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
