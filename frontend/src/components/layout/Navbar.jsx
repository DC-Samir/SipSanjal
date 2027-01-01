import { Link, useLocation, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import ThemeToggle from "../ui/ThemeToggle";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";
import { getAuthenticatedDestination } from "../../utils/authRedirect";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const dashboardPath = user ? getAuthenticatedDestination(user) : "/";
  const isHomePage = pathname === "/";
  const landingLinks = [
    ["Why SipSanjaal", "why"],
    ["For whom", "audiences"],
    ["How it works", "how"],
    ["FAQs", "faq"],
  ];

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <header className="bg-white">
      <Container
        maxWidth="1200px"
        className={
          user
            ? "flex min-h-14 flex-wrap items-center justify-between gap-y-2 px-4 py-2 sm:h-14 sm:flex-nowrap sm:gap-y-0 sm:py-0"
            : "flex h-14 items-center justify-between px-4"
        }
      >
        <Link
          to={dashboardPath}
          className="inline-flex items-center gap-1.5 text-[13px] font-bold text-brand-600"
        >
          <span className="flex h-4 w-4 items-center justify-center rounded-[4px] bg-brand-600 text-[10px] leading-none text-white">
            S
          </span>
          SipSanjaal
        </Link>
        {isHomePage && (
          <nav className="hidden items-center gap-5 lg:flex">
            {landingLinks.map(([label, id]) => (
              <a
                key={id}
                href={`#${id}`}
                className="text-xs text-slate-600 hover:text-brand-700"
              >
                {label}
              </a>
            ))}
          </nav>
        )}
        <div
          className={
            user
              ? "ml-auto flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto sm:flex-nowrap sm:gap-3"
              : "flex items-center gap-3"
          }
        >
          <ThemeToggle />
          {user ? (
            <>
              <Link to="/profile" aria-label="Open profile" className="rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500">
                <Avatar name={user.name || "User"} size="small" />
              </Link>
              <span className="hidden text-xs text-slate-600 sm:inline">
                Hi, {user.name}
              </span>
              <Button
                as={Link}
                to={dashboardPath}
                variant="ghost"
                className="min-h-8 px-2 text-[11px] sm:text-xs"
              >
                <span className="sm:hidden">Home</span>
                <span className="hidden sm:inline">Dashboard</span>
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="min-h-8 px-2 text-[11px] sm:px-3 sm:text-xs"
              >
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[10px] font-medium text-slate-700 hover:text-brand-700"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-md bg-brand-600 px-3 py-1.5 text-[10px] font-semibold text-white hover:bg-brand-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </Container>
    </header>
  );
}
