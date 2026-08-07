import type { ReactNode } from "react";

export function FormSection({ title, description, children, aside }: { title: string; description?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="rounded-xl border border-admin-border bg-admin-surface">
      <header className="flex flex-col gap-3 border-b border-admin-border px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-admin-text">{title}</h2>
          {description && <p className="mt-1 max-w-2xl text-sm leading-6 text-admin-muted">{description}</p>}
        </div>
        {aside}
      </header>
      <div className="p-5">{children}</div>
    </section>
  );
}
