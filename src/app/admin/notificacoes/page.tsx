import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { NotificationCenter } from "@/components/admin/notifications/notification-center";
import { adminService } from "@/features/admin/services/admin-service";
import { formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Notificações" };

export default async function NotificationsPage() {
  const notifications = await adminService.getNotifications();
  return <AdminPage eyebrow="Sistema" title="Notificações" description="Centralize eventos operacionais e acesse rapidamente o registro relacionado." metrics={[
    { label: "Não lidas", value: formatNumber(notifications.filter((item) => !item.readAt).length), tone: "warning" },
    { label: "Críticas", value: formatNumber(notifications.filter((item) => item.priority === "CRITICAL").length), tone: "danger" },
    { label: "Alertas", value: formatNumber(notifications.filter((item) => item.priority === "WARNING").length) },
    { label: "Total", value: formatNumber(notifications.length) },
  ]}><DemoDataNotice /><NotificationCenter notifications={notifications} /></AdminPage>;
}

