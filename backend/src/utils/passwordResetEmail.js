import nodemailer from "nodemailer";
import { AppError } from "./AppError.js";

const SMTP_CONNECTION_TIMEOUT_MS = 10_000;
const SMTP_GREETING_TIMEOUT_MS = 10_000;
const SMTP_SOCKET_TIMEOUT_MS = 15_000;

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT);
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  const from = process.env.SMTP_FROM?.trim();
  let clientUrl;

  try {
    clientUrl = new URL(process.env.CLIENT_URL);
  } catch {
    throw new AppError(
      "Password reset email is not configured. Contact the site administrator.",
      503,
    );
  }

  if (
    !host ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535 ||
    !user ||
    !password ||
    !from ||
    !["http:", "https:"].includes(clientUrl.protocol)
  ) {
    throw new AppError(
      "Password reset email is not configured. Contact the site administrator.",
      503,
    );
  }

  return {
    host,
    port,
    secure: port === 465 || process.env.SMTP_SECURE === "true",
    auth: { user, pass: password },
    from,
    clientUrl,
  };
}

function createTransporter(config) {
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
    connectionTimeout: SMTP_CONNECTION_TIMEOUT_MS,
    greetingTimeout: SMTP_GREETING_TIMEOUT_MS,
    socketTimeout: SMTP_SOCKET_TIMEOUT_MS,
  });
}

export async function verifySmtpConnection(config) {
  await createTransporter(config).verify();
}

export async function sendPasswordResetOtpEmail(config, to, otp) {
  await createTransporter(config).sendMail({
    from: config.from,
    to,
    subject: "Your SipSanjaal Password Reset OTP",
    text: [
      "SipSanjaal password recovery",
      "",
      "We received a request to reset your SipSanjaal password.",
      "",
      `Your 6-digit reset code is: ${otp}`,
      "This code expires in 5 minutes. Do not share it with anyone.",
      "",
      "If you did not request a password reset, you can ignore this email.",
    ].join("\n"),
  });
}
