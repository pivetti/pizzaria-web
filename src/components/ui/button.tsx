import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "dark" | "danger" | "ghost" | "light" | "outline";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  dark: "btn-dark",
  danger: "btn-danger",
  ghost: "btn-ghost",
  light: "btn-light",
  outline: "btn-outline",
};

export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  external = false,
  className,
  disabled = false,
  loading = false,
  loadingLabel = "Carregando",
  type = "button",
  onClick,
  ariaLabel,
}: {
  href?: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  external?: boolean;
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  type?: "button" | "submit" | "reset";
  onClick?: MouseEventHandler<HTMLButtonElement>;
  ariaLabel?: string;
}) {
  const classes = cn("btn", `btn-${size}`, variantClasses[variant], className);
  const content = loading ? (
    <>
      <span aria-hidden="true" className="btn-spinner" />
      <span>{loadingLabel}</span>
    </>
  ) : children;

  if (!href) {
    return (
      <button
        aria-busy={loading || undefined}
        aria-label={ariaLabel}
        className={classes}
        disabled={disabled || loading}
        onClick={onClick}
        type={type}
      >
        {content}
      </button>
    );
  }

  return (
    <Link
      href={href}
      aria-busy={loading || undefined}
      aria-disabled={disabled || loading || undefined}
      aria-label={ariaLabel}
      className={classes}
      onClick={disabled || loading ? (event) => event.preventDefault() : undefined}
      tabIndex={disabled || loading ? -1 : undefined}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {content}
      {external ? <span className="sr-only"> (abre em nova aba)</span> : null}
    </Link>
  );
}
