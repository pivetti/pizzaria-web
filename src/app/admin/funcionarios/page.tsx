import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { EMPLOYEE_STATUS_LABELS, formatDateTime, formatNumber, getStatusLabel, ROLE_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Funcionários" };

export default async function EmployeesPage() {
  const [employees, units] = await Promise.all([adminService.getEmployees(), adminService.getUnits()]);
  const unitNames = new Map(units.map((unit) => [unit.id, unit.name]));
  return <AdminPage eyebrow="Empresa" title="Funcionários" description="Equipe, cargos, unidades e situação de acesso. Nenhuma senha é armazenada ou exibida." metrics={[
    { label: "Pessoas cadastradas", value: formatNumber(employees.length) },
    { label: "Ativos", value: formatNumber(employees.filter((employee) => employee.status === "ACTIVE").length), tone: "primary" },
    { label: "Convites pendentes", value: formatNumber(employees.filter((employee) => employee.status === "INVITED").length), tone: "warning" },
    { label: "Entregadores", value: formatNumber(employees.filter((employee) => employee.roleCode === "DELIVERY_DRIVER").length) },
  ]}><DemoDataNotice /><ResourceList caption="Equipe cadastrada" searchPlaceholder="Buscar nome, e-mail ou cargo" filterField="status" filterLabel="Todos os status" fields={[
    { key: "name", label: "Nome" }, { key: "email", label: "E-mail" }, { key: "phone", label: "Telefone" }, { key: "role", label: "Cargo" }, { key: "units", label: "Unidades" }, { key: "status", label: "Status", format: "status" }, { key: "lastAccess", label: "Último acesso" }, { key: "createdAt", label: "Cadastro" },
  ]} records={employees.map((employee) => ({ id: employee.id, values: { name: employee.name, email: employee.email, phone: employee.phone, role: getStatusLabel(ROLE_LABELS, employee.roleCode), units: employee.unitIds.map((id) => unitNames.get(id) ?? id).join(", "), status: getStatusLabel(EMPLOYEE_STATUS_LABELS, employee.status), lastAccess: employee.lastAccessAt ? formatDateTime(employee.lastAccessAt) : "Nunca acessou", createdAt: formatDateTime(employee.createdAt) } }))} /></AdminPage>;
}
