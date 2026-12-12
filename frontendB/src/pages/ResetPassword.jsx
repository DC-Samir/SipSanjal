import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { resetPassword } from "../api/auth";
import AuthCard from "../components/auth/AuthCard";
import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import PasswordInput from "../components/ui/PasswordInput";
import { validatePasswordReset } from "../utils/validators";

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError("");
    const nextErrors = validatePasswordReset(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      setServerError("This reset link is invalid or expired. Request a new one.");
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword(token, form.password);
      navigate("/login", { replace: true, state: { passwordReset: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="Use at least 8 characters for your new password."
      footer={
        <Link to="/forgot-password" className="font-semibold text-brand-700">
          Request another reset link
        </Link>
      }
    >
      {!token ? (
        <div className="flex flex-col gap-4">
          <Alert>This reset link is missing or invalid. Request a new one.</Alert>
          <Button as={Link} to="/forgot-password" className="w-full">
            Request reset link
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <Alert>{serverError}</Alert>
          <PasswordInput
            id="password"
            name="password"
            label="New password"
            autoComplete="new-password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            label="Confirm new password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
          />
          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Updating password..." : "Update password"}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}
