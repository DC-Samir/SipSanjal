import Container from "../layout/Container";
import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section id="top">
      <Container maxWidth="1200px" className="px-4 pt-7 sm:pt-8">
        <h1 className="text-[25px] font-bold leading-tight tracking-tight text-slate-600 sm:text-[27px]">
          Your hospitality career, verified and portable.
        </h1>
        <p className="mt-2 text-[11px] leading-[1.5] text-slate-400">
          SipSanjaal connects hospitality professionals with employers through
          a structured Hospitality Experience Passport of roles, skills and
          certifications.
        </p>
        <div className="mt-2 flex flex-col items-start gap-2 min-[420px]:flex-row">
          <Link
            to="/opportunities"
            className="inline-flex min-h-6 items-center justify-center rounded-md bg-brand-500 px-3 py-1 text-[10px] font-semibold text-white hover:bg-brand-600"
          >
            Find Hospitality Opportunities
          </Link>
          <Link
            to="/passport"
            className="inline-flex min-h-6 items-center justify-center rounded-md bg-accent-500 px-3 py-1 text-[10px] font-semibold text-white hover:bg-[#b8782d]"
          >
            Build Your Experience Passport
          </Link>
        </div>
      </Container>
    </section>
  );
}
