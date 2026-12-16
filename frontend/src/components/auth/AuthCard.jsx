import { Link } from "react-router-dom";

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div
      className="flex min-h-[calc(100vh-7rem)] items-center justify-center
bg-[#f5f6fb] px-4 py-8"
    >
      <div
        className="w-full max-w-[294px] rounded-[10px] border border-[#e1e5ee]
bg-white p-5"
      >
        <Link
          to="/"
          className="mb-2 flex items-center gap-1.5 text-[13px] font-bold
leading-[18px] text-[#17345d]"
        >
          <span className="flex size-[18px] items-center justify-center
rounded-[5px] bg-[#17345d] text-[10px] leading-none text-white">
            S
          </span>
          SipSanjaal
        </Link>
        <h1 className="text-[16px] font-bold leading-5 text-[#172744]">
          {title}
        </h1>
        <p className="mt-1 text-[10px] leading-[14px] text-slate-500">
          {subtitle}
        </p>
        <div className="mt-2">{children}</div>
        {footer && (
          <p className="mt-2 text-[10px] leading-4 text-slate-500">{footer}</p>
        )}
      </div>
    </div>
  );
}
