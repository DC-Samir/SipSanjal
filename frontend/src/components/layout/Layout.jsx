import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const { pathname } = useLocation();
  const isPortalPage =
    pathname === "/dashboard" ||
    pathname === "/employer" ||
    pathname.startsWith("/employer/") ||
    pathname === "/profile-photo-onboarding" ||
    pathname === "/credentials" ||
    pathname === "/opportunities" ||
    pathname === "/opportunities/saved" ||
    pathname.startsWith("/opportunities/") ||
    pathname === "/applications" ||
    pathname === "/professionals" ||
    pathname === "/experiences" ||
    pathname.startsWith("/experiences/");
  const isAdminPage = pathname === "/admin" || pathname.startsWith("/admin/");
  const isHomePage = pathname === "/";
  const usesPortalLayout = isPortalPage || isAdminPage;

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {!usesPortalLayout && !isHomePage && <Navbar />}
      <main className={usesPortalLayout ? "flex flex-1" : undefined}>
        <Outlet />
      </main>
      {!usesPortalLayout && !isHomePage && <Footer />}
    </div>
  );
}
