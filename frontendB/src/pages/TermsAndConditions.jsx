import { Link } from "react-router-dom";

const terms = [
  {
    title: "1. Using CampusHub",
    paragraphs: [
      "CampusHub provides tools for accessing campus information and services. By creating an account or using the service, you agree to these Terms and Conditions.",
      "You must provide accurate account information and keep it up to date. You are responsible for activity carried out through your account and for keeping your sign-in details secure.",
    ],
  },
  {
    title: "2. Acceptable use",
    paragraphs: [
      "Use CampusHub only for lawful, campus-related purposes. Do not misuse the service, interfere with its operation, attempt unauthorized access, or submit content that is unlawful, abusive, misleading, or infringes another person's rights.",
    ],
  },
  {
    title: "3. Your information and content",
    paragraphs: [
      "You remain responsible for information you submit. You authorize CampusHub to store and use that information as needed to provide and maintain the service. Do not submit sensitive personal information unless the service specifically requests it.",
    ],
  },
  {
    title: "4. Availability and changes",
    paragraphs: [
      "We may update, suspend, or discontinue parts of CampusHub to maintain or improve the service. We aim to keep information available and accurate, but do not guarantee uninterrupted access or that every item of information will be error-free.",
    ],
  },
  {
    title: "5. Account suspension",
    paragraphs: [
      "Access may be restricted or an account suspended when these terms are violated, when required to protect users or the service, or when required by law.",
    ],
  },
  {
    title: "6. Changes to these terms",
    paragraphs: [
      "These terms may be updated as CampusHub changes. The latest version will be posted on this page. Continued use after an update means you accept the revised terms.",
    ],
  },
];

export default function TermsAndConditions() {
  return (
    <div className="bg-slate-50 px-4 py-10 sm:py-14">
      <article className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
        <Link
          to="/"
          className="text-sm font-semibold text-brand-700 hover:text-brand-900"
        >
          Back to CampusHub
        </Link>
        <h1 className="mt-5 text-3xl font-bold text-slate-900">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: December 12, 2026
        </p>
        <p className="mt-6 leading-7 text-slate-700">
          Please read these terms before using CampusHub. They explain the
          basic rules for using this campus management service.
        </p>
        <div className="mt-8 space-y-7">
          {terms.map((section) => (
            <section key={section.title}>
              <h2 className="text-lg font-semibold text-slate-900">
                {section.title}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p
                  key={paragraph}
                  className="mt-2 leading-7 text-slate-700"
                >
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>
        <p className="mt-8 border-t border-slate-200 pt-5 text-sm text-slate-500">
          These general terms should be reviewed and adapted for your
          institution and local requirements before public use.
        </p>
      </article>
    </div>
  );
}
