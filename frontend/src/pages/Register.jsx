import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { validateRegister } from "../utils/validators";

const inputClassName =
  "h-[27px] w-full rounded-[6px] border border-[#e1e6ef] bg-[#f5f6fa] px-2 text-[10px] text-slate-700 outline-none placeholder:text-slate-500 focus:border-[#17345d] focus:ring-1 focus:ring-[#17345d]/20";
const passwordInputClassName = `${inputClassName} pr-8`;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-0.5 block text-[9px] font-semibold leading-3 text-[#111d35]"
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
    <main className="flex min-h-[calc(100vh-7rem)] items-center justify-center bg-[#f5f6fb] px-4 py-8">
      <section className="w-full max-w-[294px] rounded-[10px] border border-[#e1e5ee] bg-white p-5">
        <Link
          to="/"
          className="mb-2 flex items-center gap-1.5 text-[13px] font-bold leading-[18px] text-[#17345d]"
        >
          <span className="flex size-[18px] items-center justify-center rounded-[5px] bg-[#17345d] text-[10px] leading-none text-white">
            S
          </span>
          SipSanjaal
        </Link>
        <h1 className="text-[16px] font-bold leading-5 text-[#172744]">
          Create account
        </h1>
        <p className="mt-1 text-[10px] leading-[14px] text-slate-500">
          Join as a professional or employer
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-2 flex flex-col gap-2"
        >
          {serverError && (
            <p role="alert" className="text-[10px] leading-4 text-red-600">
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
              className="flex items-start gap-1.5 text-[10px] leading-4 text-slate-600"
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
                className="mt-0.5 size-3 shrink-0 accent-[#17345d]"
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
                className="mt-1 text-[10px] text-red-600"
              >
                {errors.termsAccepted}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="mt-0 h-[27px] w-full rounded-[6px] bg-[#17345d] text-[10px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="mt-2 text-[10px] leading-4 text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-medium text-[#17345d]">
            Login
          </Link>
        </p>
      </section>
    </main>
  );
}
