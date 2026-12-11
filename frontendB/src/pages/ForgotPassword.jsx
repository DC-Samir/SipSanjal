import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import Input from "../components/ui/Input";
import Button from "../components/ui/Button";
import { validateForgotPassword } from "../utils/validators";

export default function ForgotPassword() {
  const [form, setForm] = useState({ email: "" });
  const [errors, setErrors] = useState({});

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validateForgotPassword(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    console.log("Valid password reset request:", form);
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter the email address associated with your account."
      footer={
        <>
          Remember your password?{" "}
          <Link to="/login" className="font-semibold text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <Input
          id="email"
          name="email"
          type="email"
          label="Email"
          placeholder="you@example.com"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Button type="submit" className="w-full">
          Reset password
        </Button>
      </form>
    </AuthCard>
  );
}
