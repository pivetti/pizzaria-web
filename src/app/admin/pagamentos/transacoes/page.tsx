import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { PaymentOperations } from "@/components/admin/payments/payment-operations";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata = { title: "Transações" };

export default async function TransactionsPage() {
  const [payments, refunds] = await Promise.all([adminService.getPayments(), adminService.getRefunds()]);
  return <AdminPage eyebrow="Pagamentos" title="Transações" description="Filtre transações e simule conciliação, pagamento manual ou solicitação de estorno sem expor dados sensíveis."><DemoDataNotice>Operações são locais e descartadas ao recarregar. Não há gateway nem autorização real.</DemoDataNotice><PaymentOperations payments={payments} refunds={refunds} mode="transactions" /></AdminPage>;
}
