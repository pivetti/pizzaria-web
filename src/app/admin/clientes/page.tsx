import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatDateTime, formatNumber } from "@/features/admin/utils/format";

export const metadata = { title: "Clientes" };

export default async function CustomersPage() {
  const customers = await adminService.getCustomers();
  const recurring = customers.filter((customer) => customer.orderCount > 1).length;
  const consent = customers.filter((customer) => customer.marketingConsent).length;
  const spent = customers.reduce((total, customer) => total + customer.totalSpent, 0);
  return (
    <AdminPage
      eyebrow="Gestão"
      title="Clientes"
      description="Consulte histórico e relacionamento usando somente os dados necessários para atendimento."
      metrics={[
        { label: "Clientes cadastrados", value: formatNumber(customers.length) },
        { label: "Recorrentes", value: formatNumber(recurring), detail: "Mais de um pedido", tone: "success" },
        { label: "Marketing autorizado", value: formatNumber(consent), detail: "Consentimento demonstrativo" },
        { label: "Valor total registrado", value: formatCurrency(spent), detail: "No conjunto de demonstração" },
      ]}
    >
      <DemoDataNotice />
      <ResourceList
        caption="Clientes cadastrados"
        searchPlaceholder="Buscar nome, telefone ou e-mail"
        filterField="segment"
        filterLabel="Todos os segmentos"
        fields={[
          { key: "name", label: "Cliente" },
          { key: "phone", label: "Telefone" },
          { key: "email", label: "E-mail" },
          { key: "orders", label: "Pedidos" },
          { key: "spent", label: "Total gasto" },
          { key: "ticket", label: "Ticket médio" },
          { key: "lastOrder", label: "Último pedido" },
          { key: "segment", label: "Segmento", format: "status" },
          { key: "status", label: "Status", format: "status" },
          { key: "marketing", label: "Marketing" },
          { key: "createdAt", label: "Cadastro" },
        ]}
        records={customers.map((customer) => ({
          id: customer.id,
          href: `/admin/clientes/${customer.id}`,
          values: {
            name: customer.name,
            phone: customer.phone,
            email: customer.email ?? "Não informado",
            orders: formatNumber(customer.orderCount),
            spent: formatCurrency(customer.totalSpent),
            ticket: formatCurrency(customer.averageTicket),
            lastOrder: customer.lastOrderAt ? formatDateTime(customer.lastOrderAt) : "Sem pedidos",
            segment: customer.orderCount > 1 ? "Recorrente" : "Novo",
            status: customer.status === "ACTIVE" ? "Ativo" : customer.status === "INACTIVE" ? "Inativo" : "Bloqueado",
            marketing: customer.marketingConsent ? "Autorizado" : "Não autorizado",
            createdAt: formatDateTime(customer.createdAt),
          },
        }))}
      />
    </AdminPage>
  );
}
