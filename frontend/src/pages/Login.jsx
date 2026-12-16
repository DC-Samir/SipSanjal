import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { validateLogin } from "../utils/validators";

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

export default function Login() {
  const { login, user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user && !submitting) {
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
    }
  }, [loading, user, submitting, location.state, navigate]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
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
    const nextErrors = validateLogin(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    try {
      await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });
      navigate(location.state?.from?.pathname || "/dashboard", {
        replace: true,
      });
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
          Log in
        </h1>
        <p className="mt-1 text-[10px] leading-[14px] text-slate-500">
          Welcome back to SipSanjaal
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-2 flex flex-col gap-2"
        >
          {location.state?.registered && (
            <p role="status" className="text-[10px] leading-4 text-green-700">
              Account created. You can log in now.
            </p>
          )}
          {location.state?.passwordReset && (
            <p role="status" className="text-[10px] leading-4 text-green-700">
              Your password has been updated. You can log in now.
            </p>
          )}
          {serverError && (
            <p role="alert" className="text-[10px] leading-4 text-red-600">
              {serverError}
            </p>
          )}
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
              autoComplete="current-password"
              required
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={passwordInputClassName}
            />
          </Field>
          <button
            type="submit"
            disabled={submitting}
            className="h-[27px] w-full rounded-[6px] bg-[#17345d] text-[10px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-2 text-[10px] leading-4 text-slate-500">
          <Link to="/forgot-password" className="text-[#17345d]">
            Forgot password?
          </Link>
          <span aria-hidden="true"> · </span>
          No account?{" "}
          <Link to="/register" className="font-medium text-[#17345d]">
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}
