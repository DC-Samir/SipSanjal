export default function FeatureCard({ number, title }) {
  return (
    <article className="rounded-xl border border-slate-200 px-3 py-2.5">
      <div className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-accent-500 text-[10px] font-semibold text-white">
        {number}
      </div>
      <h3 className="mt-1 text-[10px] font-semibold leading-4 text-slate-900">
        {title}
      </h3>
    </article>
  );
}