import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { resetPasswordWithAuthorization } from "../api/auth";
import AuthField, {
  authPasswordInputClassName,
} from "../components/auth/AuthField";
import AuthCard from "../components/auth/AuthCard";
import PasswordInput from "../components/ui/PasswordInput";
import { validatePasswordReset } from "../utils/validators";
import {
  clearPasswordRecoverySession,
  PASSWORD_RECOVERY_AUTHORIZATION_KEY,
} from "../utils/passwordRecoverySession";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [resetAuthorization] = useState(
    () =>
      sessionStorage.getItem(PASSWORD_RECOVERY_AUTHORIZATION_KEY) || "",
  );
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const hasValidAuthorization = /^[a-f0-9]{64}$/i.test(resetAuthorization);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
    setErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
    setServerError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");

    const nextErrors = validatePasswordReset(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!hasValidAuthorization) {
      setServerError("Verify your reset code before choosing a new password.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPasswordWithAuthorization(
        resetAuthorization,
        form.password,
        form.confirmPassword,
      );
      clearPasswordRecoverySession();
      navigate("/login", { replace: true, state: { passwordReset: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleRestart() {
    clearPasswordRecoverySession();
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Use at least 8 characters, including uppercase and lowercase letters, a number, and a symbol."
      footer={
        <>
          <Link
            to="/login"
            onClick={handleRestart}
            className="font-semibold text-brand-700"
          >
            Back to login
          </Link>
          <span aria-hidden="true"> · </span>
          <Link
            to="/forgot-password"
            onClick={handleRestart}
            className="font-semibold text-brand-700"
          >
            Start password recovery again
          </Link>
        </>
      }
    >
      {!hasValidAuthorization ? (
        <div className="flex flex-col gap-2">
          <p role="alert" className="text-[10px] leading-4 text-red-600">
            Verify your 6-digit reset code before setting a new password.
          </p>
          <Link
            to="/forgot-password"
            onClick={handleRestart}
            className="flex h-[27px] w-full items-center justify-center
rounded-[6px] bg-[#17345d] text-[10px] font-semibold text-white"
          >
            Request a reset code
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2">
          {serverError && (
            <p role="alert" className="text-[10px] leading-4 text-red-600">
              {serverError}
            </p>
          )}
          <AuthField
            id="password"
            label="New password"
            error={errors.password}
          >
            <PasswordInput
              id="password"
              name="password"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={authPasswordInputClassName}
            />
          </AuthField>
          <AuthField
            id="confirmPassword"
            label="Confirm password"
            error={errors.confirmPassword}
          >
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              autoComplete="new-password"
              required
              value={form.confirmPassword}
              onChange={handleChange}
              aria-invalid={Boolean(errors.confirmPassword)}
              aria-describedby={
                errors.confirmPassword ? "confirmPassword-error" : undefined
              }
              className={authPasswordInputClassName}
            />
          </AuthField>
          <button
            type="submit"
            disabled={submitting}
            className="h-[27px] w-full rounded-[6px] bg-[#17345d] text-[10px]
font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Updating password..." : "Reset Password"}
          </button>
        </form>
      )}
    </AuthCard>
  );
}
