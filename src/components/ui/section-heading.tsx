export function SectionHeading({ eyebrow, title, description, light = false }: { eyebrow: string; title: string; description?: string; light?: boolean }) {
  return <div className="max-w-2xl"><p className="eyebrow">{eyebrow}</p><h2 className="section-title mt-3">{title}</h2>{description && <p className={`mt-5 text-base leading-7 ${light ? "text-white/65" : "text-muted"}`}>{description}</p>}</div>;
}
