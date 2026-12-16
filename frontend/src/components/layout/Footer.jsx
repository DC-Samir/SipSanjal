import Container from "./Container";

export default function Footer() {
  return (
    <footer className="py-3">
      <Container
        maxWidth="1200px"
        className="px-4 text-[9px] text-slate-500"
      >
        <p>
          © 2026 SipSanjaal · Hospitality Experience &amp; Recruitment Platform
        </p>
      </Container>
    </footer>
  );
}
