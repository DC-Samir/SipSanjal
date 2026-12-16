import { Link } from "react-router-dom";

const terms = [
  {
    title: "1. Platform purpose",
    paragraphs: [
      "SipSanjaal is a hospitality experience and recruitment platform that connects hospitality professionals, particularly returnees with overseas experience, with hospitality employers in Nepal. By creating an account or using the platform, you agree to these Terms and Conditions.",
    ],
  },
  {
    title: "2. User accounts",
    paragraphs: [
      "Provide accurate, current information when registering and update it when it changes. Keep your sign-in credentials private and take responsibility for activity carried out through your account. Contact the platform administrator if you believe your account has been used without your permission.",
    ],
  },
  {
    title: "3. Professional profiles",
    paragraphs: [
      "Professionals must provide truthful information about employment history, experience, skills, qualifications and other profile details. Do not claim work, skills or qualifications that you do not have.",
    ],
  },
  {
    title: "4. Hospitality Experience Passport",
    paragraphs: [
      "When submitting hospitality experience details, provide genuine job responsibilities, employment dates, workplaces and supporting information. You are responsible for the accuracy of the details and evidence you submit.",
    ],
  },
  {
    title: "5. Document and evidence review",
    paragraphs: [
      "Administrators may review certificates and employment evidence submitted through the platform. Uploading a document does not mean it has been verified or approved. Further information may be requested where the platform supports that process.",
    ],
  },
  {
    title: "6. Employer responsibilities",
    paragraphs: [
      "Employers must provide accurate company information and details about job opportunities. Use professional profile information responsibly and only for legitimate hospitality recruitment purposes.",
    ],
  },
  {
    title: "7. Job opportunities and applications",
    paragraphs: [
      "Employers are responsible for the accuracy and suitability of their job postings. Professionals are responsible for reviewing eligibility requirements and the information in their applications before submitting them. Recruitment decisions and communications are between the relevant professionals and employers.",
    ],
  },
  {
    title: "8. Prohibited activities",
    paragraphs: [
      "Do not submit fake experience, forged certificates, misleading job advertisements or another person's information. Impersonation, harassment, unlawful conduct and misuse of information obtained through the platform are not permitted.",
    ],
  },
  {
    title: "9. Information and privacy",
    paragraphs: [
      "SipSanjaal stores account and profile information, along with documents submitted through available platform features, to provide its profile, recruitment and review functions. Administrators may access submissions relevant to those functions. Only provide information and documents relevant to your use of the platform, and do not upload sensitive or unrelated material.",
    ],
  },
  {
    title: "10. Administrator actions",
    paragraphs: [
      "Administrators may review submitted evidence, manage inappropriate platform content and take action on accounts that violate these terms, in accordance with the platform's available features.",
    ],
  },
  {
    title: "11. Platform limitations",
    paragraphs: [
      "SipSanjaal facilitates connections between professionals and employers. It does not guarantee job listings, interviews, employment, verification outcomes or any particular recruitment result. Users are responsible for their own decisions and interactions.",
    ],
  },
  {
    title: "12. Changes to these terms",
    paragraphs: [
      "These terms may be updated as SipSanjaal develops. The latest version will be posted on this page. Please review it from time to time; continued use of the platform after an update means you accept the revised terms.",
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
          Back to SipSanjaal
        </Link>
        <h1 className="mt-5 text-3xl font-bold text-slate-900">
          Terms and Conditions
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Last updated: December 14, 2026
        </p>
        <p className="mt-6 leading-7 text-slate-700">
          Please read these terms before using SipSanjaal. They describe the
          responsibilities of professionals, employers and other users of the
          hospitality experience and recruitment platform.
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
          These terms apply to use of the SipSanjaal platform and may be
          updated as its features develop.
        </p>
      </article>
    </div>
  );
}
