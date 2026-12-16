const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function validateLogin({ email, password }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  }
  return errors;
}
export function validateRegister({
  name,
  email,
  password,
  confirmPassword,
  profileType,
  termsAccepted,
}) {
  const errors = {};
  if (!name.trim()) {
    errors.name = "Full name is required";
  } else if (name.trim().length < 2 || name.trim().length > 100) {
    errors.name = "Name must be between 2 and 100 characters";
  }
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (new TextEncoder().encode(password).length > 72) {
    errors.password = "Password must be at most 72 bytes";
  } else if (
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    errors.password =
      "Use uppercase and lowercase letters, a number, and a symbol";
  }
  if (!confirmPassword) {
    errors.confirmPassword = "Confirm your password";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  if (!profileType) {
    errors.profileType = "Select a profile type";
  }
  if (termsAccepted !== true) {
    errors.termsAccepted = "You must agree to the Terms and Conditions";
  }
  return errors;
}

export function validateForgotPassword({ email }) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required";
  } else if (!EMAIL_REGEX.test(email.trim())) {
    errors.email = "Enter a valid email address";
  }
  return errors;
}

export function validateResetOtp({ otp }) {
  const errors = {};
  if (!otp) {
    errors.otp = "Reset code is required";
  } else if (!/^\d{6}$/.test(otp)) {
    errors.otp = "Enter the 6-digit reset code";
  }
  return errors;
}

export function validatePasswordReset({ password, confirmPassword }) {
  const errors = {};
  if (!password) {
    errors.password = "Password is required";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (new TextEncoder().encode(password).length > 72) {
    errors.password = "Password must be at most 72 bytes";
  } else if (
    !/[a-z]/.test(password) ||
    !/[A-Z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    errors.password =
      "Use uppercase and lowercase letters, a number, and a symbol";
  }
  if (!confirmPassword) {
    errors.confirmPassword = "Confirm your password";
  } else if (confirmPassword !== password) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}
