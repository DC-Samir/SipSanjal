import { useState } from "react";

const defaultInputClassName =
  "min-h-11 w-full rounded-lg border bg-white px-3 pr-10 text-base text-slate-900 outline-none placeholder:text-slate-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-100";

export default function PasswordInput({
  id,
  label,
  error,
  className,
  ...props
}) {
  const [visible, setVisible] = useState(false);
  const isInvalid = Boolean(error || props["aria-invalid"]);

  return (
    <div className={label ? "flex flex-col gap-1.5" : ""}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={isInvalid}
          aria-describedby={error ? `${id}-error` : props["aria-describedby"]}
          className={
            className ||
            `${defaultInputClassName} ${
              error ? "border-red-500" : "border-slate-300"
            }`
          }
        />
        <button
          type="button"
          onClick={() => setVisible((currentVisible) => !currentVisible)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute inset-y-0 right-1 inline-flex w-7 items-center justify-center rounded text-slate-500 hover:text-brand-700 focus-visible:outline-2 focus-visible:outline-offset-1"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" />
            <circle cx="12" cy="12" r="2.5" />
            {!visible && <path d="m4 4 16 16" />}
          </svg>
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
