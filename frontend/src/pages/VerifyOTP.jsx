import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  resendPasswordResetOtp,
  verifyPasswordResetOtp,
} from "../api/auth";
import AuthField, {
  authInputClassName,
} from "../components/auth/AuthField";
import AuthCard from "../components/auth/AuthCard";
import {
  clearPasswordRecoverySession,
  PASSWORD_RECOVERY_AUTHORIZATION_KEY,
  PASSWORD_RECOVERY_EMAIL_KEY,
  PASSWORD_RECOVERY_RESEND_UNTIL_KEY,
} from "../utils/passwordRecoverySession";
import { validateResetOtp } from "../utils/validators";

function getInitialCooldown() {
  const resendUntil = Number(
    sessionStorage.getItem(PASSWORD_RECOVERY_RESEND_UNTIL_KEY),
  );
  return Number.isFinite(resendUntil)
    ? Math.max(Math.ceil((resendUntil - Date.now()) / 1000), 0)
    : 0;
}

export default function VerifyOTP() {
  const navigate = useNavigate();
  const [email] = useState(
    () => sessionStorage.getItem(PASSWORD_RECOVERY_EMAIL_KEY) || "",
  );
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [serverError, setServerError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(getInitialCooldown);

  useEffect(() => {
    if (!email) {
      navigate("/forgot-password", { replace: true });
    }
  }, [email, navigate]);

  useEffect(() => {
    if (resendCooldown === 0) return undefined;
    const timer = setTimeout(
      () => setResendCooldown((remaining) => Math.max(remaining - 1, 0)),
      1000,
    );
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  async function handleVerify(event) {
    event.preventDefault();
    setServerError("");
    setFeedback("");

    const errors = validateResetOtp({ otp });
    setOtpError(errors.otp || "");
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const result = await verifyPasswordResetOtp(email, otp);
      if (!/^[a-f0-9]{64}$/i.test(result.resetAuthorization || "")) {
        throw new Error("Reset verification could not be completed. Try again.");
      }
      sessionStorage.setItem(
        PASSWORD_RECOVERY_AUTHORIZATION_KEY,
        result.resetAuthorization,
      );
      navigate("/reset-password", { replace: true });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResend() {
    if (resendCooldown > 0 || submitting) return;
    setServerError("");
    setFeedback("");
    setSubmitting(true);

    try {
      const result = await resendPasswordResetOtp(email);
      sessionStorage.removeItem(PASSWORD_RECOVERY_AUTHORIZATION_KEY);
      const cooldown = result.resendAfterSeconds || 60;
      sessionStorage.setItem(
        PASSWORD_RECOVERY_RESEND_UNTIL_KEY,
        String(Date.now() + cooldown * 1000),
      );
      setResendCooldown(cooldown);
      setOtp("");
      setFeedback(
        "If an account exists for that email, a new reset code may have been sent.",
      );
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleBackToForgotPassword() {
    clearPasswordRecoverySession();
  }

  if (!email) return null;

  return (
    <AuthCard
      title="Verify your email"
      subtitle="Enter the 6-digit code sent to your email address."
      footer={
        <Link
          to="/forgot-password"
          onClick={handleBackToForgotPassword}
          className="font-semibold text-brand-700"
        >
          Return to Forgot Password
        </Link>
      }
    >
      <div className="mb-2 text-[10px] leading-4 text-slate-600">
        Code sent to <span className="font-medium text-slate-900">{email}</span>
      </div>
      <p role="status" className="mb-2 text-[10px] leading-4 text-green-700">
        If an account exists for that email, a reset code may have been sent.
        The code expires in 5 minutes.
      </p>
      {serverError && (
        <p role="alert" className="mb-2 text-[10px] leading-4 text-red-600">
          {serverError}
        </p>
      )}
      {feedback && (
        <p role="status" className="mb-2 text-[10px] leading-4 text-green-700">
          {feedback}
        </p>
      )}
      <form onSubmit={handleVerify} noValidate className="flex flex-col gap-2">
        <AuthField id="otp" label="6-digit verification code" error={otpError}>
          <input
            id="otp"
            name="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]{6}"
            maxLength={6}
            required
            value={otp}
            onChange={(event) => {
              setOtp(event.target.value.replace(/\D/g, "").slice(0, 6));
              setOtpError("");
              setServerError("");
            }}
            aria-invalid={Boolean(otpError)}
            aria-describedby={otpError ? "otp-error" : undefined}
            className={authInputClassName}
          />
        </AuthField>
        <button
          type="submit"
          disabled={submitting}
          className="h-[27px] w-full rounded-[6px] bg-[#17345d] text-[10px]
font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Verifying..." : "Verify OTP"}
        </button>
      </form>
      <div className="mt-2">
        <button
          type="button"
          disabled={submitting || resendCooldown > 0}
          onClick={handleResend}
          className="text-[10px] font-medium text-[#17345d] disabled:cursor-not-allowed disabled:text-slate-400"
        >
          {submitting
            ? "Please wait..."
            : resendCooldown > 0
              ? `Resend code in ${resendCooldown}s`
              : "Resend OTP"}
        </button>
      </div>
    </AuthCard>
  );
}
