import Link from "next/link";
import type { MouseEventHandler, ReactNode, Ref } from "react";

export type AdminButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type AdminButtonSize = "sm" | "md";

export interface ButtonProps {
  readonly children: ReactNode;
  readonly href?: string;
  readonly variant?: AdminButtonVariant;
  readonly size?: AdminButtonSize;
  readonly className?: string;
  readonly iconOnly?: boolean;
  readonly disabled?: boolean;
  readonly type?: "button" | "submit" | "reset";
  readonly onClick?: MouseEventHandler<HTMLButtonElement>;
  readonly ariaLabel?: string;
  readonly target?: "_blank" | "_self";
  readonly rel?: string;
  readonly buttonRef?: Ref<HTMLButtonElement>;
}

export function Button({
  children,
  href,
  variant = "secondary",
  size = "md",
  className = "",
  iconOnly = false,
  disabled = false,
  type = "button",
  onClick,
  ariaLabel,
  target,
  rel,
  buttonRef,
}: ButtonProps) {
  const classes = `admin-button admin-button--${variant} admin-button--${size}${iconOnly ? " admin-button--icon" : ""} ${className}`.trim();

  if (href) {
    return (
      <Link
        aria-disabled={disabled || undefined}
        aria-label={ariaLabel}
        className={classes}
        href={href}
        onClick={disabled ? (event) => event.preventDefault() : undefined}
        rel={rel}
        tabIndex={disabled ? -1 : undefined}
        target={target}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      aria-label={ariaLabel}
      className={classes}
      disabled={disabled}
      onClick={onClick}
      ref={buttonRef}
      type={type}
    >
      {children}
    </button>
  );
}
