import Image from "next/image";
import { cn } from "@/lib/utils";

export function MediaFrame({
  image,
  alt,
  label,
  className,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  placeholderVariant = "default",
}: {
  image?: string;
  alt: string;
  label: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  placeholderVariant?: "default" | "brand" | "label";
}) {
  return (
    <div className={cn("relative isolate overflow-hidden bg-brand-surface text-brand-text", className)}>
      {image ? (
        <Image
          src={image}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          className="object-cover"
        />
      ) : placeholderVariant !== "default" ? (
        <div aria-hidden="true" className="relative flex h-full min-h-48 items-center justify-center overflow-hidden p-6 text-center">
          <span className="absolute -right-12 -top-12 h-44 w-44 rounded-full border-[20px] border-primary/15" />
          <span className="absolute -bottom-8 -left-8 h-28 w-28 rotate-12 rounded-3xl border border-primary/30" />
          <span className="absolute inset-x-8 top-8 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          <span className="relative flex flex-col items-center">
            {placeholderVariant === "brand" ? (
              <>
                <span className="text-xs font-black tracking-[0.18em] text-primary">{label}</span>
                <strong className="mt-3 font-display text-[clamp(2rem,5vw,4rem)] leading-[0.88] tracking-[-0.03em] text-brand-text">
                  CHEFIA
                </strong>
                <span className="mt-3 text-[0.64rem] font-black tracking-[0.2em] text-primary">
                  PIZZARIA &amp; DELIVERY
                </span>
              </>
            ) : (
              <>
                <strong className="max-w-[18rem] font-display text-[clamp(1.7rem,4vw,3.25rem)] leading-[0.9] tracking-[-0.02em] text-brand-text">
                  {label}
                </strong>
                <span className="mt-3 text-[0.62rem] font-black tracking-[0.2em] text-primary">CHEFIA PIZZARIA</span>
              </>
            )}
          </span>
        </div>
      ) : (
        <div
          role="img"
          aria-label={`${alt}. Fotografia oficial ainda não fornecida.`}
          className="flex h-full min-h-48 flex-col items-center justify-center p-6 text-center"
        >
          <span className="text-xs font-black tracking-[0.18em] text-primary">{label}</span>
          <p className="mt-3 max-w-xs text-sm leading-6 text-brand-text/65">Fotografia oficial em breve.</p>
        </div>
      )}
    </div>
  );
}
