import { Link } from "react-router-dom";
import Container from "../components/layout/Container";
import Button from "../components/ui/Button";

export default function Forbidden() {
  return (
    <Container className="py-20 text-center">
      <p className="text-5xl font-extrabold text-brand-600">403</p>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">
        Access unavailable
      </h1>
      <p className="mt-2 text-slate-600">
        This page is available to employer and administrator accounts.
      </p>
      <div className="mt-7 flex justify-center">
        <Button as={Link} to="/dashboard">
          Return to dashboard
        </Button>
      </div>
    </Container>
  );
}
