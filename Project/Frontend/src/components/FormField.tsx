import { ReactNode } from "react";

interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
}

// Label + input slot + hint + error message, laid out the same way
// everywhere. The error gets id "<id>-error" so the input can point at it
// with aria-describedby (screen readers then read the error).
export function FormField({ id, label, required, hint, error, children }: FormFieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-[#41584b]">
        {label}
        {required && <span className="ml-0.5 text-red-700" aria-hidden="true">*</span>}
        {!required && <span className="ml-1 text-xs font-normal text-[#91a097]">(optional)</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-[#91a097]">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function inputClasses(hasError: boolean): string {
  const base =
    "w-full rounded-xl border bg-[#fbfcfb] px-3.5 py-3 text-sm text-[#20352d] outline-none transition placeholder:text-[#9aa9a0] focus:bg-white focus:ring-4";
  return hasError
    ? `${base} border-red-400 focus:border-red-500 focus:ring-red-500/10`
    : `${base} border-[#dce5de] focus:border-[#527c69] focus:ring-[#123b32]/[0.08]`;
}