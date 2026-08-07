import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  light = false,
  centered = false,
  id,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  light?: boolean;
  centered?: boolean;
  id?: string;
}) {
  return (
    <div className={cn("max-w-2xl", centered && "mx-auto text-center")}>
      <p className={cn("eyebrow", light && "!text-primary")}>{eyebrow}</p>
      <h2 id={id} className="section-title mt-3">{title}</h2>
      {description ? (
        <p className={cn("mt-5 text-base leading-7", light ? "text-brand-text/70" : "text-muted")}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
