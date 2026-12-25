export function getAuthenticatedDestination(user, fromPath) {
  if (user?.role === "ADMIN") {
    return "/admin";
  }

  const isAdminPath =
    typeof fromPath === "string" &&
    (fromPath === "/admin" || fromPath.startsWith("/admin/"));
  const isSafeLocalPath =
    typeof fromPath === "string" &&
    fromPath.startsWith("/") &&
    !fromPath.startsWith("//") &&
    fromPath !== "/login" &&
    !isAdminPath;

  if (user?.role === "USER" && isSafeLocalPath) {
    return fromPath;
  }

  if (
    user?.role === "USER" &&
    user.profile_type === "PROFESSIONAL"
  ) {
    return "/dashboard";
  }

  if (user?.role === "USER" && user.profile_type === "EMPLOYER") {
    return "/dashboard";
  }

  return "/dashboard";
}
