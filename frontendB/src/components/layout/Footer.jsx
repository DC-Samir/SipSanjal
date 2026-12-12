import Container from "./container";
import { Link } from "react-router-dom";
const year = new Date().getFullYear();
export default function Footer() {
  return (
    <footer id="contact" className="border-t border-slate-200 bg-slate-50 py-8">
      <Container
        className="flex flex-col items-center gap-2 text-center text-sm
text-slate-600 sm:flex-row sm:justify-between sm:text-left"
      >
        <p>CampusHub, a Campus Management System</p>
        <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-5">
          <Link
            to="/terms-and-conditions"
            className="font-medium text-brand-700 hover:text-brand-900"
          >
            Terms and Conditions
          </Link>
          <p>&copy; {year} All rights reserved</p>
        </div>
      </Container>
    </footer>
  );
}
