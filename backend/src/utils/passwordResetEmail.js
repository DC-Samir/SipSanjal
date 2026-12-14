import nodemailer from "nodemailer";
import { AppError } from "./AppError.js";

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

export async function sendPasswordResetEmail(config, to, resetUrl) {
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });

  await transporter.sendMail({
    from: config.from,
    to,
    subject: "Reset your CampusHub password",
    text: [
      "We received a request to reset your CampusHub password.",
      "",
      `Use this link within 15 minutes: ${resetUrl}`,
      "",
      "If you did not request a password reset, you can ignore this email.",
    ].join("\n"),
  });
}
