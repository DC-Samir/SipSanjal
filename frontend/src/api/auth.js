import { api } from "./client";

export function registerUser(details) {
  return api("/auth/register", { method: "POST", body: details });
}
export function loginUser(credentials) {
  return api("/auth/login", { method: "POST", body: credentials });
}
export function logoutUser() { 
  return api("/auth/logout", { method: "POST" });
}
export function getCurrentUser() {
  return api("/auth/me");
}
export function requestPasswordReset(email) {
  return api("/auth/forgot-password", { method: "POST", body: { email } });
}
export function verifyPasswordResetOtp(email, otp) {
  return api("/auth/verify-reset-otp", {
    method: "POST",
    body: { email, otp },
  });
}
export function resendPasswordResetOtp(email) {
  return api("/auth/resend-reset-otp", {
    method: "POST",
    body: { email },
  });
}
export function resetPasswordWithAuthorization(
  resetAuthorization,
  password,
  confirmPassword,
) {
  return api("/auth/reset-password", {
    method: "POST",
    body: { resetAuthorization, password, confirmPassword },
  });
}
