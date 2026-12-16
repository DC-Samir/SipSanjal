export const PASSWORD_RECOVERY_EMAIL_KEY = "sipsanjaal.passwordRecovery.email";
export const PASSWORD_RECOVERY_AUTHORIZATION_KEY =
  "sipsanjaal.passwordRecovery.authorization";
export const PASSWORD_RECOVERY_RESEND_UNTIL_KEY =
  "sipsanjaal.passwordRecovery.resendUntil";

export function clearPasswordRecoverySession() {
  sessionStorage.removeItem(PASSWORD_RECOVERY_EMAIL_KEY);
  sessionStorage.removeItem(PASSWORD_RECOVERY_AUTHORIZATION_KEY);
  sessionStorage.removeItem(PASSWORD_RECOVERY_RESEND_UNTIL_KEY);
}
