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
  const isEmployerPath =
    typeof fromPath === "string" &&
    (fromPath === "/employer" || fromPath.startsWith("/employer/"));

  if (user?.role === "USER" && user.profile_type === "EMPLOYER") {
    if (
      isSafeLocalPath &&
      (fromPath === "/profile" ||
        fromPath === "/professionals" ||
        fromPath === "/employer" ||
        fromPath.startsWith("/employer/"))
    ) {
      return fromPath;
    }
    return "/employer";
  }

  if (user?.role === "USER" && user.profile_type === "PROFESSIONAL") {
    if (isSafeLocalPath && !isEmployerPath) return fromPath;
    return "/dashboard";
  }

  return "/dashboard";
}
