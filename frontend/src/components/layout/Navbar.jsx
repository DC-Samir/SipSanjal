import { Link, useLocation, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import ThemeToggle from "../ui/ThemeToggle";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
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
        className="flex h-14 items-center justify-between px-4"
      >
        <Link
          to={user ? "/dashboard" : "/"}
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
        <div className="flex items-center gap-3">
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
                to="/dashboard"
                variant="ghost"
                className="min-h-8 px-2 text-xs"
              >
                Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={handleLogout}
                className="min-h-8 px-3 text-xs"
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
