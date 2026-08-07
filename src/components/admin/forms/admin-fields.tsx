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
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-admin-text">
        {label}{required && <span className="ml-1 text-danger" aria-hidden="true">*</span>}
        {required && <span className="sr-only"> (obrigatório)</span>}
      </label>
      {children}
      {(error || hint) && (
        <p id={descriptionId} className={`mt-1.5 text-xs ${error ? "font-medium text-danger" : "text-admin-muted"}`}>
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
        className={`min-h-11 w-full rounded-lg border bg-admin-surface-elevated px-3 py-2 text-sm text-admin-text outline-none placeholder:text-admin-muted focus:ring-2 disabled:bg-admin-surface-muted disabled:text-admin-muted ${error ? "border-danger/60 focus:border-danger focus:ring-danger/20" : "border-admin-border focus:border-primary focus:ring-primary/25"} ${className}`}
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
        className={`min-h-11 w-full rounded-lg border bg-admin-surface-elevated px-3 py-2 text-sm text-admin-text outline-none focus:ring-2 disabled:bg-admin-surface-muted disabled:text-admin-muted ${error ? "border-danger/60 focus:border-danger focus:ring-danger/20" : "border-admin-border focus:border-primary focus:ring-primary/25"} ${className}`}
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
        className={`min-h-28 w-full resize-y rounded-lg border bg-admin-surface-elevated px-3 py-2 text-sm text-admin-text outline-none placeholder:text-admin-muted focus:ring-2 disabled:bg-admin-surface-muted disabled:text-admin-muted ${error ? "border-danger/60 focus:border-danger focus:ring-danger/20" : "border-admin-border focus:border-primary focus:ring-primary/25"} ${className}`}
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
    <label className={`flex min-h-14 items-center justify-between gap-4 rounded-lg border border-admin-border bg-admin-surface-elevated px-4 py-3 ${disabled ? "cursor-not-allowed opacity-55" : "cursor-pointer"}`}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-admin-text">{label}</span>
        {description && <span className="mt-0.5 block text-xs leading-5 text-admin-muted">{description}</span>}
      </span>
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(event) => onChange(event.target.checked)} disabled={disabled} />
      <span aria-hidden="true" className="relative h-6 w-11 shrink-0 rounded-full bg-admin-muted transition-colors peer-checked:bg-primary peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-admin-bg after:shadow-sm after:transition-transform peer-checked:after:translate-x-5" />
    </label>
  );
}

function slugify(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
