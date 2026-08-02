import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export function FinalCtaSection() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <Container>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#722f37] px-7 py-10 text-white shadow-[0_24px_70px_rgba(80,25,32,0.16)] sm:px-12 sm:py-12 lg:flex lg:items-center lg:justify-between lg:gap-12">
          <div
            aria-hidden="true"
            className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full border-[3rem] border-white/[0.06]"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 left-1/3 -z-10 h-44 w-44 rounded-full bg-white/[0.04] blur-sm"
          />

          <div>
            <p className="eyebrow !text-[#f2c9bd]">Uma ocasião especial?</p>
            <h2 className="mt-3 max-w-2xl font-serif text-3xl font-bold leading-tight sm:text-4xl">
              Reserve seu momento na Chefia.
            </h2>
            <p className="mt-4 max-w-xl leading-7 text-white/75">
              Consulte as informações e prepare uma experiência especial à mesa.
            </p>
          </div>

          <div className="mt-8 shrink-0 lg:mt-0">
            <Button href="/reservas" variant="light">Ver reservas</Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
