import type { ReactNode } from "react";
import { AdminIcon, type AdminIconName } from "./admin-icon";

export type StatusBadgeTone = "neutral" | "primary" | "info" | "success" | "warning" | "danger";

export function StatusBadge({ children, tone = "neutral", icon }: { readonly children: ReactNode; readonly tone?: StatusBadgeTone; readonly icon?: AdminIconName }) {
  return <span className={`admin-status-badge admin-status-badge--${tone}`}>{icon && <AdminIcon name={icon} size={14} />}<span>{children}</span></span>;
}
