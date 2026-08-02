import { AdminIcon } from "./admin-icon";

export function DemoBadge({ compact = false }: { readonly compact?: boolean }) {
  return <span className={`admin-demo-badge${compact ? " admin-demo-badge--compact" : ""}`} title="Os dados exibidos são demonstrativos"><AdminIcon name="activity" size={15} /><span>{compact ? "Demo" : "Modo demonstração"}</span></span>;
}
