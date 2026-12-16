export const authInputClassName =
  "h-[27px] w-full rounded-[6px] border border-[#e1e6ef] bg-[#f5f6fa] px-2 text-[10px] text-slate-700 outline-none placeholder:text-slate-500 focus:border-[#17345d] focus:ring-1 focus:ring-[#17345d]/20";
export const authPasswordInputClassName = `${authInputClassName} pr-8`;

export default function AuthField({ id, label, error, children }) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-0.5 block text-[9px] font-semibold leading-3 text-[#111d35]"
      >
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[10px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
