import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import ThemeToggle from "./ui/ThemeToggle";
import Avatar from "./ui/Avatar";

const navigationItems = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Experience Passport", to: "/experiences" },
  { label: "Skills & Certifications", to: "/credentials" },
  { label: "Find Opportunities", to: "/opportunities" },
  { label: "Applications", to: "/applications" },
  { label: "Saved", to: "/opportunities/saved" },
  { label: "Professional Directory", to: "/professionals" },
  { label: "Profile", to: "/profile" },
];

function isNavigationItemActive(item, pathname) {
  if (item.to === "/dashboard" || item.to === "/employer") {
    return pathname === item.to;
  }
  if (item.to === "/profile") return pathname === "/profile";
  if (item.to === "/employer/profile") return pathname === "/employer/profile";
  if (item.to === "/credentials") return pathname === "/credentials";
  if (item.to === "/opportunities") {
    return pathname === "/opportunities" || /^\/opportunities\/\d+$/.test(pathname);
  }
  if (item.to === "/opportunities/saved") return pathname === "/opportunities/saved";
  if (item.to === "/applications") return pathname === "/applications";
  if (item.to === "/professionals") return pathname === "/professionals";
  return item.to === "/experiences" && pathname.startsWith("/experiences");
}

export default function ExperiencePageLayout({
  breadcrumbs,
  title,
  action,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isEmployer = user?.role === "USER" && user?.profile_type === "EMPLOYER";
  const dashboardPath = isEmployer ? "/employer" : "/dashboard";
  const displayName = user?.name || "Professional";
  const accountLabel =
    user?.role === "ADMIN"
      ? "Administrator"
      : user?.role === "USER" && user?.profile_type === "EMPLOYER"
        ? "Employer"
        : user?.role === "USER" && user?.profile_type === "PROFESSIONAL"
          ? "Professional"
          : "Account";
  const canViewProfessionals =
    user?.role === "ADMIN" ||
    (user?.role === "USER" && user?.profile_type === "EMPLOYER");
  const visibleNavigationItems = isEmployer
    ? [
        { label: "Dashboard", to: "/employer" },
        { label: "Professional Directory", to: "/professionals" },
        { label: "Manage Opportunities", to: "/employer/opportunities" },
        { label: "Company Profile", to: "/employer/profile" },
        { label: "Profile", to: "/profile" },
      ]
    : navigationItems;

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen flex-1 bg-[#f5f6fa] text-[#172744] md:grid md:grid-cols-[176px_minmax(0,1fr)]">
      <aside className="border-b border-[#e1e6ef] bg-white px-4 py-3 md:min-h-screen md:border-b-0 md:border-r md:px-3 md:py-5">
        <Link
          to={dashboardPath}
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#14325C]"
        >
          <span className="flex size-4 items-center justify-center rounded-[4px] bg-[#14325C] text-[10px] leading-none text-white">
            S
          </span>
          SipSanjaal
        </Link>
        <nav
          aria-label={isEmployer ? "Employer navigation" : "Professional navigation"}
          className="mt-4 flex gap-1 overflow-x-auto pb-1 md:flex-col md:overflow-visible"
        >
          {visibleNavigationItems
            .filter((item) => item.to !== "/professionals" || canViewProfessionals)
            .map((item) => {
            const active = isNavigationItemActive(item, pathname);
            return item.to ? (
              <Link
                key={item.label}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-md px-2 py-1.5 text-[11px] transition-colors ${
                  active
                    ? "bg-[#e4ebf6] font-semibold text-[#14325C]"
                    : "text-[#263957] hover:bg-[#f1f4f9]"
                }`}
              >
                {item.label}
              </Link>
            ) : (
              <span
                key={item.label}
                aria-disabled="true"
                className="shrink-0 rounded-md px-2 py-1.5 text-[11px] text-slate-400"
              >
                {item.label}
              </span>
            );
            })}
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="flex h-14 items-center justify-between border-b border-[#e1e6ef] bg-white px-4 sm:px-7">
          <span className="text-[11px] font-semibold text-[#263957]">
            {isEmployer ? "Employer Portal" : "Professional Portal"}
          </span>
          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Avatar name={displayName} size="small" />
            <span className="hidden text-[10px] leading-tight sm:block">
              <span className="block font-semibold text-[#172744]">
                {displayName}
              </span>
              <span className="text-slate-500">{accountLabel}</span>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-[#e1e6ef] px-3 py-1.5 text-[10px] font-medium text-[#172744] hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1100px] px-4 py-5 sm:px-6 sm:py-7 lg:px-8">
          <p className="text-[10px] text-slate-500">
            {breadcrumbs.map((breadcrumb, index) => (
              <span key={breadcrumb.label}>
                {index > 0 && <span className="px-1.5">/</span>}
                {breadcrumb.to && index < breadcrumbs.length - 1 ? (
                  <Link
                    to={breadcrumb.to}
                    className="hover:text-[#14325C]"
                  >
                    {breadcrumb.label}
                  </Link>
                ) : (
                  breadcrumb.label
                )}
              </span>
            ))}
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-bold tracking-tight text-[#172744] sm:text-2xl">
              {title}
            </h1>
            {action}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
