import { PermissionsMatrix } from "@/components/admin/employees/permissions-matrix";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata = { title: "Permissões" };

export default async function PermissionsPage() {
  const [roles, permissions] = await Promise.all([adminService.getRoles(), adminService.getPermissions()]);
  return <AdminPage eyebrow="Funcionários" title="Cargos e permissões" description="Matriz RBAC preparada para restringir ações por cargo. O bloqueio visual não substitui autorização no servidor."><DemoDataNotice>Alterações na matriz ficam somente nesta página e serão descartadas ao recarregar.</DemoDataNotice><PermissionsMatrix roles={roles} permissions={permissions} /></AdminPage>;
}
