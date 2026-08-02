import type { ReactNode } from "react";

export interface FormFieldControlProps {
  readonly id: string;
  readonly "aria-describedby"?: string;
  readonly "aria-invalid"?: true;
}

export interface FormFieldProps {
  readonly id: string;
  readonly label: string;
  readonly hint?: string;
  readonly error?: string;
  readonly required?: boolean;
  readonly className?: string;
  readonly children: (controlProps: FormFieldControlProps) => ReactNode;
}

export function FormField({ id, label, hint, error, required = false, className = "", children }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`admin-form-field ${className}`.trim()}>
      <label htmlFor={id}>{label}{required && <span aria-hidden="true"> *</span>}</label>
      {children({ id, "aria-describedby": describedBy, "aria-invalid": error ? true : undefined })}
      {hint && <p className="admin-form-field-hint" id={hintId}>{hint}</p>}
      {error && <p className="admin-form-field-error" id={errorId} role="alert">{error}</p>}
    </div>
  );
}
