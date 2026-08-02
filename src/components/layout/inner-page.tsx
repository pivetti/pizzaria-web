import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";
export function InnerPage({ eyebrow, title, intro, children }: { eyebrow: string; title: string; intro: string; children: ReactNode }) { return <><section className="border-b border-border py-16 sm:py-24"><Container><p className="eyebrow">{eyebrow}</p><h1 className="section-title mt-3 max-w-3xl">{title}</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-muted">{intro}</p></Container></section><section className="section-space bg-surface"><Container>{children}</Container></section></>; }
