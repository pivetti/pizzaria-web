"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

type FieldShellProps = {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
};

function FieldShell({ label, htmlFor, hint, error, required, children }: FieldShellProps) {
  const descriptionId = hint || error ? `${htmlFor}-description` : undefined;
  return (
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-[#343434]">
        {label}{required && <span className="ml-1 text-[#b42318]" aria-hidden="true">*</span>}
        {required && <span className="sr-only"> (obrigatório)</span>}
      </label>
      {children}
      {(error || hint) && (
        <p id={descriptionId} className={`mt-1.5 text-xs ${error ? "font-medium text-[#b42318]" : "text-[#667085]"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

type AdminInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
};

export const AdminInput = forwardRef<HTMLInputElement, AdminInputProps>(function AdminInput(
  { label, hint, error, id, required, className = "", ...props },
  ref,
) {
  const fieldId = id ?? props.name ?? slugify(label);
  return (
    <FieldShell label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <input
        {...props}
        ref={ref}
        id={fieldId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${fieldId}-description` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none placeholder:text-[#98a2b3] focus:ring-2 ${error ? "border-[#f0a29b] focus:border-[#b42318] focus:ring-[#b42318]/15" : "border-[#cbc8c0] focus:border-[#d98500] focus:ring-[#f5a000]/25"} ${className}`}
      />
    </FieldShell>
  );
});

type AdminSelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "className"> & {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export function AdminSelect({ label, hint, error, id, required, className = "", children, ...props }: AdminSelectProps) {
  const fieldId = id ?? props.name ?? slugify(label);
  return (
    <FieldShell label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <select
        {...props}
        id={fieldId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${fieldId}-description` : undefined}
        className={`min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-[#d98500] focus:ring-2 focus:ring-[#f5a000]/25 ${error ? "border-[#f0a29b]" : "border-[#cbc8c0]"} ${className}`}
      >
        {children}
      </select>
    </FieldShell>
  );
}

type AdminTextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> & {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
};

export function AdminTextarea({ label, hint, error, id, required, className = "", ...props }: AdminTextareaProps) {
  const fieldId = id ?? props.name ?? slugify(label);
  return (
    <FieldShell label={label} htmlFor={fieldId} hint={hint} error={error} required={required}>
      <textarea
        {...props}
        id={fieldId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${fieldId}-description` : undefined}
        className={`min-h-28 w-full resize-y rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-[#d98500] focus:ring-2 focus:ring-[#f5a000]/25 ${error ? "border-[#f0a29b]" : "border-[#cbc8c0]"} ${className}`}
      />
    </FieldShell>
  );
}

type AdminToggleProps = {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
};

export function AdminToggle({ label, description, checked, onChange, disabled = false }: AdminToggleProps) {
  return (
    <label className={`flex min-h-14 items-center justify-between gap-4 rounded-lg border border-[#dedbd3] bg-white px-4 py-3 ${disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"}`}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[#343434]">{label}</span>
        {description && <span className="mt-0.5 block text-xs leading-5 text-[#667085]">{description}</span>}
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} disabled={disabled} />
      <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full bg-[#bbb8b0] transition-colors peer-checked:bg-[#26734d] peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#d98500] after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

