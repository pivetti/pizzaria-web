import Link from "next/link";
import { navigation } from "@/data/site";
import { Container } from "@/components/ui/container";
import { MobileMenu } from "./mobile-menu";
export function Header() { return <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md"><Container className="flex h-[4.75rem] items-center justify-between"><Link href="/" aria-label="Chefia Pizzaria — Início" className="font-serif text-xl font-bold leading-none">CHEFIA <small className="block font-sans text-[.52rem] tracking-[.18em] text-[#985c00]">PIZZARIA & DELIVERY</small></Link><nav className="hidden items-center gap-7 md:flex" aria-label="Navegação principal">{navigation.map(i => <Link className="text-sm font-semibold hover:text-[#985c00]" href={i.href} key={i.href}>{i.label}</Link>)}</nav><Link href="/pedido" className="btn btn-primary hidden lg:inline-flex">Pedir agora</Link><MobileMenu /></Container></header>; }
