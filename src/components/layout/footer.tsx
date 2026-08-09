import Link from "next/link";
import { navigation, site } from "@/data/site";
import { WHATSAPP_URL } from "@/lib/constants";
import { Container } from "@/components/ui/container";
import { SiteLogo } from "./site-logo";

export function Footer() {
  return (
    <footer className="border-t border-brand-border bg-brand-black py-14 text-brand-text">
      <Container>
        <div className="grid gap-10 border-b border-brand-border pb-10 md:grid-cols-[1.2fr_1fr_1fr]">
          <div>
            <SiteLogo inverted />
            <p className="mt-5 max-w-xs text-sm leading-6 text-brand-text/65">{site.slogan}</p>
          </div>
          <div>
            <p className="mb-4 font-bold">Navegue</p>
            <nav className="grid grid-cols-2 gap-1" aria-label="Navegação do rodapé">
              {navigation.map((item) => (
                <Link
                  href={item.href}
                  key={item.href}
                  className="inline-flex min-h-11 items-center text-sm text-brand-text/70 transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
          <div>
            <p className="mb-4 font-bold">Fale com a Chefia</p>
            <a
              className="inline-flex min-h-11 items-center text-brand-text/70 transition-colors hover:text-primary"
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp: {site.phone}
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            {site.instagram ? (
              <a
                className="flex min-h-11 items-center text-brand-text/70 transition-colors hover:text-primary"
                href={site.instagram.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {site.instagram.label}
                <span className="sr-only"> (abre em nova aba)</span>
              </a>
            ) : null}
          </div>
        </div>
        <div className="flex flex-col gap-3 pt-5 text-xs text-brand-text/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Chefia Pizzaria. Todos os direitos reservados.</p>
          <nav className="flex flex-wrap gap-x-5" aria-label="Informações legais">
            <Link className="inline-flex min-h-11 items-center transition-colors hover:text-primary" href="/privacidade">
              Privacidade
            </Link>
            <Link className="inline-flex min-h-11 items-center transition-colors hover:text-primary" href="/termos">
              Termos de uso
            </Link>
          </nav>
        </div>
      </Container>
    </footer>
  );
}
