import { AdminPage, AdminSection, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatDateTime, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Auditoria" };

export default async function AuditPage() {
  const logs = await adminService.getAuditLogs();
  return <AdminPage eyebrow="Sistema" title="Auditoria" description="Histórico somente leitura de operações críticas, preparado para rastreabilidade futura." metrics={[
    { label: "Eventos registrados", value: formatNumber(logs.length) },
    { label: "Usuários envolvidos", value: formatNumber(new Set(logs.map((log) => log.employeeName)).size) },
    { label: "Entidades afetadas", value: formatNumber(new Set(logs.map((log) => log.entityType)).size) },
    { label: "Registros editáveis", value: "0", detail: "Logs são imutáveis", tone: "success" },
  ]}><DemoDataNotice>IP, sessão autenticada e trilha persistente dependerão do backend. Estes registros são fictícios.</DemoDataNotice><ResourceList caption="Registros de auditoria" searchPlaceholder="Buscar usuário, ação, entidade ou identificador" filterField="entity" filterLabel="Todas as entidades" fields={[
    { key: "date", label: "Data" }, { key: "user", label: "Usuário" }, { key: "action", label: "Ação" }, { key: "entity", label: "Entidade", format: "status" }, { key: "identifier", label: "Identificador" }, { key: "description", label: "Descrição" }, { key: "before", label: "Antes" }, { key: "after", label: "Depois" }, { key: "ip", label: "IP futuro" },
  ]} records={logs.map((log) => ({ id: log.id, values: { date: formatDateTime(log.occurredAt), user: log.employeeName, action: log.action, entity: log.entityType, identifier: log.entityId, description: log.description, before: formatSnapshot(log.before), after: formatSnapshot(log.after), ip: log.ipAddress ?? "Não registrado" } }))} /><AdminSection title="Integridade dos registros" description="Logs não podem ser editados pelo painel."><p className="text-sm leading-6 text-admin-muted">Em produção, cada ação crítica deverá registrar identidade autenticada, valores anteriores e posteriores, timestamp do servidor e contexto técnico mínimo, com retenção alinhada à LGPD.</p></AdminSection></AdminPage>;
}

function formatSnapshot(snapshot: Readonly<Record<string, unknown>> | undefined) {
  if (!snapshot || Object.keys(snapshot).length === 0) return "—";
  return Object.entries(snapshot)
    .map(([key, value]) => `${key}: ${formatSnapshotValue(value)}`)
    .join(" · ");
}

function formatSnapshotValue(value: unknown) {
  if (value === null) return "vazio";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (typeof value === "number") return formatNumber(value);
  if (typeof value === "string") return value;
  return JSON.stringify(value) ?? "—";
}
