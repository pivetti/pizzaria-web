import type { ReactNode } from "react";
import { AdminIcon, type AdminIconName } from "./admin-icon";

export function EmptyState({ icon = "search", title, description, action }: { readonly icon?: AdminIconName; readonly title: string; readonly description?: string; readonly action?: ReactNode }) {
  return (
    <div className="admin-empty-state">
      <span className="admin-empty-state-icon"><AdminIcon name={icon} size={24} /></span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
      {action && <div className="admin-empty-state-action">{action}</div>}
    </div>
  );
}
