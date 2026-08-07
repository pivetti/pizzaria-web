import { FeatureIcon } from "@/components/icons/feature-icon";
import { Container } from "@/components/ui/container";
import { benefits } from "@/data/site";

export function BenefitsStrip() {
  return (
    <section className="border-y border-foreground bg-primary text-foreground" aria-label="Benefícios da Chefia">
      <Container>
        <ul className="grid grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit, index) => (
            <li
              key={benefit.title}
              className={[
                "flex min-w-0 flex-col justify-between gap-4 px-3 py-5 sm:min-h-28 sm:flex-row sm:items-center sm:justify-start sm:px-5 lg:min-h-32 lg:px-6",
                index === 0 ? "border-b border-r border-foreground/30 lg:border-b-0" : "",
                index === 1 ? "border-b border-foreground/30 lg:border-b-0 lg:border-r" : "",
                index === 2 ? "border-r border-foreground/30" : "",
              ].join(" ")}
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-black text-primary sm:h-11 sm:w-11">
                <FeatureIcon name={benefit.icon} />
              </span>
              <span className="min-w-0">
                <span className="mb-1 block text-[0.62rem] font-black tracking-[0.18em] text-foreground/55" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <strong className="block text-xs font-black leading-5 sm:text-sm sm:leading-5">{benefit.title}</strong>
                <span className="mt-1 hidden text-xs leading-5 text-foreground/70 sm:block">
                  {benefit.description}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
