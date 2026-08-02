import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
export function Button({ href, children, variant = "primary", external = false }: { href: string; children: ReactNode; variant?: "primary" | "dark" | "light" | "outline"; external?: boolean }) {
  return <Link href={href} className={cn("btn", `btn-${variant}`)} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</Link>;
}
