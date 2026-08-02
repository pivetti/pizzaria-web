import type { ReactNode } from "react";
import { DemoBadge } from "./demo-badge";

export interface PageHeaderProps {
  readonly title: string;
  readonly description?: string;
  readonly eyebrow?: string;
  readonly actions?: ReactNode;
  readonly meta?: ReactNode;
  readonly demo?: boolean;
}

export function PageHeader({ title, description, eyebrow, actions, meta, demo = false }: PageHeaderProps) {
  return (
    <div className="admin-page-header">
      <div className="admin-page-header-copy">
        {(eyebrow || demo) && <div className="admin-page-header-overline">{eyebrow && <span>{eyebrow}</span>}{demo && <DemoBadge />}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {meta && <div className="admin-page-header-meta">{meta}</div>}
      </div>
      {actions && <div className="admin-page-header-actions">{actions}</div>}
    </div>
  );
}
