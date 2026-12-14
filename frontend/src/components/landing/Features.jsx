import Container from "../layout/Container";
import FeatureCard from "./FeatureCard";

const userTypes = [
  {
    title: "For Professionals",
    description:
      "Record overseas and local experience, upload evidence for verification and apply to matching roles.",
  },
  {
    title: "For Employers",
    description:
      "Publish opportunities, search verified professionals and review passports before you recruit.",
  },
];

const features = [
  "Create Profile",
  "Add Experience",
  "Find / Publish Opportunities",
  "Apply / Recruit",
];

export default function Features() {
  return (
    <section className="pb-2">
      <Container maxWidth="1200px" className="px-4">
        <div className="grid gap-2 sm:grid-cols-2">
          {userTypes.map((userType) => (
            <article
              key={userType.title}
              className="rounded-xl border border-slate-200 px-3 py-2.5"
            >
              <h2 className="text-[11px] font-semibold text-slate-900">
                {userType.title}
              </h2>
              <p className="mt-1 text-[9px] leading-[1.35] text-slate-500">
                {userType.description}
              </p>
            </article>
          ))}
        </div>

        <div id="how" className="mt-3">
          <h2 className="text-sm font-bold text-slate-900">How it works</h2>
          <div className="mt-2 grid grid-cols-1 gap-2 min-[420px]:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <FeatureCard
                key={feature}
                number={index + 1}
                title={feature}
              />
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
