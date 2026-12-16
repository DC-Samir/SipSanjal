import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(() =>
    document.documentElement.dataset.theme === "dark" ? "dark" : "light",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("sipsanjaal-theme", theme);
  }, [theme]);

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
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() =>
              setTheme((currentTheme) =>
                currentTheme === "dark" ? "light" : "dark",
              )
            }
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            aria-pressed={theme === "dark"}
            className="inline-flex min-h-8 items-center gap-1 rounded-md border border-slate-200 px-2 text-[10px] font-medium text-slate-700 hover:bg-slate-50"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-3.5"
            >
              {theme === "dark" ? (
                <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5 8.5 8.5 0 1 0 20.5 15.5Z" />
              ) : (
                <>
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
                </>
              )}
            </svg>
            {theme === "dark" ? "Light mode" : "Dark mode"}
          </button>
          {user ? (
            <>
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
