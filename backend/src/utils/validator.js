const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_PROFILE_TYPES = ["PROFESSIONAL", "EMPLOYER"];

export function validateRegister(body) {
  const { name, email, password, profile_type } = body ?? {};

  if (!name || !email || !password || !profile_type) {
    return "Name, email, password, and profile_type are required";
  }

  if (typeof name !== "string" || name.trim().length < 2) {
    return "Name must be at least 2 characters";
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return "Please provide a valid email address";
  }

  if (typeof password !== "string" || password.length < 8) {
    return "Password must be at least 8 characters";
  }

  if (password.length > 72) {
    return "Password must be at most 72 characters";
  }

  const normalizedProfileType = profile_type.toUpperCase().trim();
  if (!ALLOWED_PROFILE_TYPES.includes(normalizedProfileType)) {
    return "profile_type must be either 'PROFESSIONAL' or 'EMPLOYER'";
  }

  return null;
}

export function validateLogin(body) {
  const { email, password } = body ?? {};

  if (!email || !password || typeof email !== "string" || typeof password !== "string") {
    return "Email and password are required";
  }

  if (!email.trim() || !password) {
    return "Email and password cannot be empty";
  }

  return null;
}