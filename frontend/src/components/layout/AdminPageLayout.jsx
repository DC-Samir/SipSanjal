import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import ThemeToggle from "../ui/ThemeToggle";

const navigationItems = [
  { label: "Dashboard", to: "/admin", exact: true },
  { label: "Users", to: "/admin/users" },
  { label: "Evidence Verification", to: "/admin/evidence" },
  { label: "Opportunities", to: "/admin/opportunities" },
  { label: "Applications", to: "/admin/applications" },
];

function getInitials(name = "") {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "AD"
  );
}

export default function AdminPageLayout({
  breadcrumbs = [],
  title,
  action,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const adminName = user?.name || "Admin";

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="admin-portal min-h-screen flex-1 bg-[#f5f6fa] text-[#172744] md:flex">
      <aside className="border-b border-[#e1e6ef] bg-white px-4 py-3 md:min-h-screen md:w-48 md:shrink-0 md:border-b-0 md:border-r md:px-3 md:py-3">
        <Link
          to="/admin"
          className="inline-flex items-center gap-2 text-sm font-bold text-[#14325C]"
        >
          <span className="flex size-5 items-center justify-center rounded-md bg-[#14325C] text-[10px] text-white">
            S
          </span>
          SipSanjaal
        </Link>
        <nav
          aria-label="Admin navigation"
          className="mt-3 flex gap-1 overflow-x-auto md:flex-col md:overflow-visible"
        >
          {navigationItems.map((item) => {
            const active = item.exact
              ? pathname === item.to
              : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-md px-2.5 py-2 text-xs transition-colors ${
                  active
                    ? "bg-[#e4ebf6] font-semibold text-[#14325C]"
                    : "text-[#263957] hover:bg-[#f1f4f9]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-[#e1e6ef] bg-white px-4 sm:px-6">
          <span className="text-xs font-semibold text-[#172744]">Admin Portal</span>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[#14325C] text-[9px] font-semibold text-white"
            >
              {getInitials(adminName)}
            </span>
            <span className="hidden text-[10px] leading-tight sm:block">
              <span className="block font-semibold text-[#172744]">{adminName}</span>
              <span className="text-slate-500">Admin</span>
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

        <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-7">
          <div className="mx-auto w-full max-w-[1200px]">
            {breadcrumbs.length > 0 && (
              <p className="text-[10px] text-slate-500">
                {breadcrumbs.map((breadcrumb, index) => (
                  <span key={breadcrumb.label}>
                    {index > 0 && <span className="px-1.5">/</span>}
                    {breadcrumb.to && index < breadcrumbs.length - 1 ? (
                      <Link to={breadcrumb.to} className="hover:text-[#14325C]">
                        {breadcrumb.label}
                      </Link>
                    ) : (
                      breadcrumb.label
                    )}
                  </span>
                ))}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-xl font-bold tracking-tight text-[#172744] sm:text-2xl">
                {title}
              </h1>
              {action}
            </div>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
