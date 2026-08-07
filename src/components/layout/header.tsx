"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { navigation } from "@/data/site";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { MobileMenu } from "./mobile-menu";
import { SiteLogo } from "./site-logo";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 12);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      <a
        href="#main-content"
        className="site-skip-link"
      >
        Ir para o conteúdo
      </a>
      <header
        className={cn(
          "sticky top-0 z-50 border-b border-brand-border bg-brand-black text-brand-text transition-shadow",
          scrolled && "shadow-md",
        )}
      >
        <Container className="flex h-[var(--header-height)] items-center justify-between gap-5">
          <SiteLogo inverted />
          <nav className="hidden items-center gap-5 lg:flex xl:gap-7" aria-label="Navegação principal">
            {navigation.map((item) => {
              const current = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-md text-sm font-bold transition-colors hover:text-primary",
                    current ? "text-primary" : "text-brand-text/75",
                  )}
                  href={item.href}
                  key={item.href}
                  aria-current={current ? "page" : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <Link href="/pedido" className="btn btn-primary max-lg:!hidden lg:inline-flex">
            Pedir agora
          </Link>
          <MobileMenu />
        </Container>
      </header>
    </>
  );
}
