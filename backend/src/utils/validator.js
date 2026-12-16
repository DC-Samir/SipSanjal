const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(body) {
  const {
    name,
    email,
    password,
    confirmPassword,
    profileType,
    termsAccepted,
  } = body ?? {};
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    typeof confirmPassword !== "string" ||
    typeof profileType !== "string"
  ) {
    return "Name, email, password, confirm password and profile type are required";
  }
  if (name.trim().length < 2 || name.trim().length > 100) {
    return "Name must be between 2 and 100 characters";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password must be at most 72 bytes";
  }
  if (
    password.length < 8 ||
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return "Password must be at least 8 characters and include uppercase, lowercase, a number and a symbol";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match";
  }
  if (!["PROFESSIONAL", "EMPLOYER"].includes(profileType)) {
    return "Profile type must be PROFESSIONAL or EMPLOYER";
  }
  if (termsAccepted !== true) {
    return "You must accept the Terms and Conditions";
  }
  return null;
}

export function validateForgotPassword(body) {
  const { email } = body ?? {};
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "A valid email address is required";
  }
  return null;
}

export function validateResetOtp(body) {
  const { email, otp } = body ?? {};
  if (typeof email !== "string" || !EMAIL_REGEX.test(email.trim())) {
    return "A valid email address is required";
  }
  if (typeof otp !== "string" || !/^\d{6}$/.test(otp)) {
    return "Enter the 6-digit reset code";
  }
  return null;
}

export function validateResetPassword(body) {
  if (
    typeof body?.resetAuthorization !== "string" ||
    !/^[a-f0-9]{64}$/i.test(body.resetAuthorization)
  ) {
    return "This reset authorization is invalid or expired";
  }
  const { password, confirmPassword } = body;
  if (typeof password !== "string") {
    return "Password is required";
  }
  if (password.length < 8) {
    return "Password must be at least 8 characters";
  }
  if (Buffer.byteLength(password, "utf8") > 72) {
    return "Password must be at most 72 bytes";
  }
  if (
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    return "Password must include uppercase and lowercase letters, a number and a symbol";
  }
  if (typeof confirmPassword !== "string" || confirmPassword !== password) {
    return "Passwords do not match";
  }
  return null;
}
export function validateLogin(body) {
  const { email, password } = body ?? {};
  if (
    typeof email !== "string" ||
    typeof password !== "string" ||
    !email.trim() ||
    !password
  ) {
    return "Email and password are required";
  }
  if (!EMAIL_REGEX.test(email.trim())) {
    return "Email is not valid";
  }
  return null;
}
