import { benefits } from "@/data/site";
import { FeatureIcon } from "@/components/icons/feature-icon";
import { Container } from "@/components/ui/container";
export function BenefitsSection() { return <section className="border-y border-border bg-[#f7eedf] py-12"><Container><div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">{benefits.map(b => <div key={b.title} className="flex gap-4"><span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary/20 text-[#8d5500]"><FeatureIcon name={b.icon} /></span><div><h2 className="font-bold leading-5">{b.title}</h2><p className="mt-2 text-sm leading-5 text-muted">{b.description}</p></div></div>)}</div></Container></section>; }
