import jwt from "jsonwebtoken";
export const COOKIE_NAME = "token";
const baseOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
};
export const cookieOptions = {
  ...baseOptions,
  maxAge: 24 * 60 * 60 * 1000,
};
export const clearCookieOptions = baseOptions;
export function signToken(userId, role) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }
  return jwt.sign({ id: userId, role }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  });
}
export function verifyToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
