import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { site } from "@/data/site";

const orderingHelp = [
  "Produtos e preços só aparecem depois de confirmados",
  "Você revisa tudo antes de abrir o WhatsApp",
  "A equipe da Chefia confirma o atendimento na conversa",
];

export function HeroSection() {
  return (
    <section className="bg-brand-black text-brand-text" aria-labelledby="home-hero-title">
      <Container className="flex min-h-[calc(100svh-var(--header-height))] flex-col justify-center py-8 sm:py-12 lg:block lg:min-h-0 lg:py-24">
        <div className="mx-auto w-full max-w-[58rem] px-2 text-center min-[390px]:px-3 sm:px-4 lg:px-0">
          <p className="text-base font-black tracking-[0.12em] text-primary">
            Pizzas e esfihas em Clevelândia — PR
          </p>

          <h1
            id="home-hero-title"
            className="display-title mx-auto mt-4 max-w-[10ch] !text-[clamp(3rem,12vw,3.5rem)] !leading-[0.92] sm:mt-5 sm:max-w-[11ch] lg:!text-[clamp(3.2rem,7vw,6rem)] lg:!leading-[0.9]"
          >
            Chefia Pizzaria. <span className="text-primary">O sabor que manda.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-brand-text/85 sm:mt-6 lg:mt-7 lg:text-xl lg:leading-9">
            Consulte o que já foi publicado no cardápio e organize sua solicitação para continuar o atendimento pelo
            WhatsApp.
          </p>

          <div className="mx-auto mt-7 grid max-w-md gap-3 sm:mt-8 sm:max-w-lg sm:grid-cols-2 lg:mt-9 lg:max-w-md lg:grid-cols-1">
            <Button href="/pedido" size="lg" ariaLabel="Pedir agora e iniciar a montagem" className="!min-h-14 w-full !text-base">
              Pedir agora
            </Button>
            <Button href="/cardapio" variant="light" size="lg" className="!min-h-14 w-full !text-base">
              Ver cardápio
            </Button>
          </div>

          <a
            className="mx-auto mt-5 inline-flex min-h-11 items-center justify-center text-sm font-bold text-brand-text/75 underline decoration-primary/60 underline-offset-4 transition-colors hover:text-primary"
            href={site.whatsappUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            WhatsApp {site.phone}
            <span className="sr-only"> (abre em nova aba)</span>
          </a>

          <ol
            className="mt-9 hidden gap-5 border-t border-brand-border pt-7 text-left lg:grid lg:grid-cols-3"
            aria-label="Como começar o pedido"
          >
            {orderingHelp.map((item, index) => (
              <li key={item} className="flex items-center gap-4 sm:flex-col sm:text-center">
                <span
                  aria-hidden="true"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary text-base font-black text-foreground"
                >
                  {index + 1}
                </span>
                <span className="text-base font-bold leading-6 text-brand-text">{item}</span>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
