import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { requestPasswordReset } from "../api/auth";
import AuthField, {
  authInputClassName,
} from "../components/auth/AuthField";
import AuthCard from "../components/auth/AuthCard";
import { validateForgotPassword } from "../utils/validators";
import {
  clearPasswordRecoverySession,
  PASSWORD_RECOVERY_EMAIL_KEY,
  PASSWORD_RECOVERY_RESEND_UNTIL_KEY,
} from "../utils/passwordRecoverySession";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const errors = validateForgotPassword({ email });
    setEmailError(errors.email || "");
    if (Object.keys(errors).length > 0) return;

    const normalizedEmail = email.trim().toLowerCase();
    setSubmitting(true);
    try {
      const result = await requestPasswordReset(normalizedEmail);
      clearPasswordRecoverySession();
      sessionStorage.setItem(PASSWORD_RECOVERY_EMAIL_KEY, normalizedEmail);
      sessionStorage.setItem(
        PASSWORD_RECOVERY_RESEND_UNTIL_KEY,
        String(Date.now() + (result.resendAfterSeconds || 60) * 1000),
      );
      navigate("/verify-otp", { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your registered email address and we will send you a 6-digit reset code."
      footer={
        <Link to="/login" className="font-semibold text-brand-700">
          Back to login
        </Link>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
        {serverError && (
          <p role="alert" className="text-[10px] leading-4 text-red-600">
            {serverError}
          </p>
        )}
        <AuthField id="email" label="Email" error={emailError}>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setEmailError("");
              setServerError("");
            }}
            aria-invalid={Boolean(emailError)}
            aria-describedby={emailError ? "email-error" : undefined}
            className={authInputClassName}
          />
        </AuthField>
        <button
          type="submit"
          disabled={submitting}
          className="h-[27px] w-full rounded-[6px] bg-[#17345d] text-[10px]
font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Sending code..." : "Send reset code"}
        </button>
      </form>
    </AuthCard>
  );
}
