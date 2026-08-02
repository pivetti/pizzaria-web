import type { ReactNode } from "react";

export interface PanelProps {
  readonly children: ReactNode;
  readonly title?: string;
  readonly description?: string;
  readonly actions?: ReactNode;
  readonly className?: string;
  readonly noPadding?: boolean;
}

export function Panel({ children, title, description, actions, className = "", noPadding = false }: PanelProps) {
  return (
    <section className={`admin-panel${noPadding ? " admin-panel--no-padding" : ""} ${className}`.trim()}>
      {(title || description || actions) && (
        <header className="admin-panel-header">
          <div>{title && <h2>{title}</h2>}{description && <p>{description}</p>}</div>
          {actions && <div className="admin-panel-actions">{actions}</div>}
        </header>
      )}
      <div className="admin-panel-body">{children}</div>
    </section>
  );
}
