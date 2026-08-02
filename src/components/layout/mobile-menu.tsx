"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { navigation } from "@/data/site";

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", close); };
  }, [open]);
  return <div className="md:hidden">
    <button type="button" aria-label="Abrir menu" aria-expanded={open} aria-controls="mobile-navigation" onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full border border-border"><span className="text-xl">☰</span></button>
    <div className={`fixed inset-0 z-50 bg-dark text-white transition ${open ? "visible opacity-100" : "invisible opacity-0"}`} aria-hidden={!open}>
      <div className="container-site flex h-full flex-col py-5" id="mobile-navigation">
        <div className="flex items-center justify-between"><Logo /><button type="button" aria-label="Fechar menu" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full border border-white/20 text-2xl">×</button></div>
        <nav aria-label="Navegação móvel" className="my-auto flex flex-col gap-2">{navigation.map((item) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="font-serif text-4xl leading-tight">{item.label}</Link>)}</nav>
        <Link href="/pedido" onClick={() => setOpen(false)} className="btn btn-primary">Pedir agora</Link>
      </div>
    </div>
  </div>;
}
function Logo() { return <span className="font-serif text-xl font-bold leading-none">CHEFIA <small className="block font-sans text-[.55rem] tracking-[.2em] text-primary">PIZZARIA & DELIVERY</small></span>; }
