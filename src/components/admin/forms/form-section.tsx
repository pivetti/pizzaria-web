import type { ReactNode } from "react";

export function FormSection({ title, description, children, aside }: { title: string; description?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-xl border border-[#dedbd3] bg-white">
      <header className="flex flex-col gap-3 border-b border-[#e5e2da] px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#242424]">{title}</h2>
          {description && <p className="mt-1 max-w-2xl text-sm leading-6 text-[#667085]">{description}</p>}
        </div>
        {aside}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}
