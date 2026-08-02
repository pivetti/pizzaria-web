import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatNumber, getStatusLabel, ROLE_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Cargos" };

export default async function RolesPage() {
  const [roles, employees] = await Promise.all([adminService.getRoles(), adminService.getEmployees()]);
  return <AdminPage eyebrow="Funcionários" title="Cargos" description="Perfis iniciais de acesso e quantidade de permissões atribuídas."><DemoDataNotice /><ResourceList caption="Cargos e perfis" searchPlaceholder="Buscar cargo" fields={[
    { key: "name", label: "Cargo" }, { key: "description", label: "Descrição" }, { key: "people", label: "Pessoas" }, { key: "permissions", label: "Permissões" }, { key: "type", label: "Tipo", format: "status" },
  ]} records={roles.map((role) => ({ id: role.id, values: { name: getStatusLabel(ROLE_LABELS, role.code), description: role.description, people: formatNumber(employees.filter((employee) => employee.roleId === role.id).length), permissions: formatNumber(role.permissions.length), type: role.system ? "Cargo do sistema" : "Personalizado" } }))} /></AdminPage>;
}

