import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { SettingsView } from "@/components/admin/settings/settings-view";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata = { title: "Configurações" };

export default async function SettingsPage() {
  const settings = await adminService.getSettings();
  return <AdminPage eyebrow="Sistema" title="Configurações" description="Parâmetros gerais da operação, organizados por domínio e preparados para validação futura no servidor."><DemoDataNotice>Não existe autenticação nem banco. As mudanças desta tela permanecem somente na memória até recarregar.</DemoDataNotice><SettingsView initialSettings={settings} /></AdminPage>;
}
