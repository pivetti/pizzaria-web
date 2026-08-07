import Link from "next/link";
import type { MouseEventHandler } from "react";
import { cn } from "@/lib/utils";

export function SiteLogo({
  inverted = false,
  onClick,
}: {
  inverted?: boolean;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <Link
      href="/"
      aria-label="Chefia Pizzaria — início"
      className={cn(
        "inline-flex min-h-11 items-center rounded-lg",
        inverted ? "text-brand-text" : "text-foreground",
      )}
      onClick={onClick}
    >
      <span className="leading-none">
        <strong className="block font-serif text-xl font-black tracking-tight">CHEFIA</strong>
        <small
          className={cn(
            "mt-1 block text-[0.6rem] font-extrabold tracking-[0.18em]",
            inverted ? "text-primary" : "text-primary-strong",
          )}
        >
          PIZZARIA &amp; DELIVERY
        </small>
      </span>
    </Link>
  );
}
