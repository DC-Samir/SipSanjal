import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

const inputClassName =
  "h-8 w-full rounded-md border border-slate-300 bg-slate-50 px-2 text-xs text-slate-900 outline-none placeholder:text-slate-500 focus:border-brand-600 focus:ring-1 focus:ring-brand-100 sm:h-9";
const passwordInputClassName = `${inputClassName} pr-8`;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1 block text-[11px] font-semibold leading-4 text-slate-700"
      >
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[10px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    profileType: "PROFESSIONAL",
    termsAccepted: false,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((currentForm) => ({
      ...currentForm,
      [name]: type === "checkbox" ? checked : value,
    }));
    setErrors((currentErrors) => {
      const nextErrors = { ...currentErrors };
      delete nextErrors[name];
      return nextErrors;
    });
    setServerError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    const nextErrors = validateRegister(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        profileType: form.profileType,
        termsAccepted: form.termsAccepted,
      });
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100svh-7rem)] items-center justify-center bg-slate-50 px-4 py-4">
      <section className="w-full max-w-[360px] rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <Link
          to="/"
          className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-brand-600"
        >
          <span className="flex size-5 items-center justify-center rounded-md bg-brand-600 text-[11px] leading-none text-white">
            S
          </span>
          SipSanjaal
        </Link>
        <h1 className="text-base font-bold leading-5 tracking-tight text-slate-900">
          Create account
        </h1>
        <p className="mt-1 text-[11px] leading-4 text-slate-500">
          Join as a professional or employer
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-2 flex flex-col gap-2"
        >
          {serverError && (
            <p role="alert" className="text-xs leading-4 text-red-600">
              {serverError}
            </p>
          )}
          <Field id="name" label="Full name" error={errors.name}>
            <input
              id="name"
              name="name"
              type="text"
              placeholder="Your name"
              autoComplete="name"
              required
              value={form.name}
              onChange={handleChange}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={inputClassName}
            />
          </Field>
          <Field id="email" label="Email" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              required
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={inputClassName}
            />
          </Field>
          <Field id="password" label="Password" error={errors.password}>
            <PasswordInput
              id="password"
              name="password"
              placeholder="Min 8 characters"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={passwordInputClassName}
            />
          </Field>
          <Field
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
              className={passwordInputClassName}
            />
          </Field>
          <Field
            id="profileType"
            label="Profile type"
            error={errors.profileType}
          >
            <select
              id="profileType"
              name="profileType"
              required
              value={form.profileType}
              onChange={handleChange}
              aria-invalid={Boolean(errors.profileType)}
              aria-describedby={
                errors.profileType ? "profileType-error" : undefined
              }
              className={`${inputClassName} cursor-pointer`}
            >
              <option value="PROFESSIONAL">Professional</option>
              <option value="EMPLOYER">Employer</option>
            </select>
          </Field>
          <div>
            <label
              htmlFor="termsAccepted"
              className="flex items-start gap-1.5 text-[11px] leading-4 text-slate-600"
            >
              <input
                id="termsAccepted"
                name="termsAccepted"
                type="checkbox"
                required
                checked={form.termsAccepted}
                onChange={handleChange}
                aria-invalid={Boolean(errors.termsAccepted)}
                aria-describedby={
                  errors.termsAccepted ? "termsAccepted-error" : undefined
                }
                className="mt-0.5 size-3.5 shrink-0 accent-brand-600"
              />
              <span>
                I agree to the{" "}
                <Link
                  to="/terms-and-conditions"
                  className="font-medium text-[#17345d] underline"
                >
                  Terms and Conditions
                </Link>{" "}
                of SipSanjaal.
              </span>
            </label>
            {errors.termsAccepted && (
              <p
                id="termsAccepted-error"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {errors.termsAccepted}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-8 w-full rounded-md bg-brand-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="mt-2 text-[11px] leading-4 text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}
