import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const { pathname } = useLocation();
  const isPortalPage =
    pathname === "/dashboard" ||
    pathname === "/experiences" ||
    pathname.startsWith("/experiences/");

  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      {!isPortalPage && <Navbar />}
      <main className={isPortalPage ? "flex flex-1" : undefined}>
        <Outlet />
      </main>
      {!isPortalPage && <Footer />}
    </div>
  );
}
