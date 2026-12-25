import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import PasswordInput from "../components/ui/PasswordInput";
import { useAuth } from "../hooks/useAuth";
import { getAuthenticatedDestination } from "../utils/authRedirect";
import { validateLogin } from "../utils/validators";

const inputClassName =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100";
const passwordInputClassName = `${inputClassName} pr-8`;

function Field({ id, label, error, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-slate-700"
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
      navigate(
        getAuthenticatedDestination(user, location.state?.from?.pathname),
        {
          replace: true,
        },
      );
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
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-[calc(100vh-7rem)] items-center justify-center bg-slate-50 px-4 py-10 sm:py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <Link
          to="/"
          className="mb-6 flex items-center gap-2 text-base font-bold text-brand-600"
        >
          <span className="flex size-7 items-center justify-center rounded-md bg-brand-600 text-sm leading-none text-white">
            S
          </span>
          SipSanjaal
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Log in
        </h1>
        <p className="mt-2 text-sm leading-5 text-slate-600">
          Welcome back to SipSanjaal
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 flex flex-col gap-5"
        >
          {location.state?.registered && (
            <p role="status" className="text-sm leading-5 text-green-700">
              Account created. You can log in now.
            </p>
          )}
          {location.state?.passwordReset && (
            <p role="status" className="text-sm leading-5 text-green-700">
              Your password has been updated. You can log in now.
            </p>
          )}
          {serverError && (
            <p role="alert" className="text-sm leading-5 text-red-600">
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
            className="min-h-11 w-full rounded-lg bg-brand-600 px-4 text-base font-semibold text-white transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="mt-5 text-sm leading-5 text-slate-600">
          <Link to="/forgot-password" className="font-medium text-brand-600 hover:underline">
            Forgot password?
          </Link>
          <span aria-hidden="true"> · </span>
          No account?{" "}
          <Link to="/register" className="font-medium text-brand-600 hover:underline">
            Register
          </Link>
        </p>
      </section>
    </main>
  );
}
