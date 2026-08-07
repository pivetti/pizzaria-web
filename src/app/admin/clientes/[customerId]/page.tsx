import { notFound } from "next/navigation";
import { AdminPage, AdminSection, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ResourceList } from "@/components/admin/tables/resource-list";
import { adminService } from "@/features/admin/services/admin-service";
import { formatCurrency, formatDateTime, formatNumber, getStatusLabel, ORDER_STATUS_LABELS } from "@/features/admin/utils/format";

export const metadata = { title: "Detalhe do cliente" };

export default async function CustomerDetailPage({ params }: { params: Promise<{ customerId: string }> }) {
  const { customerId } = await params;
  const [customer, orders, reservations, payments] = await Promise.all([
    adminService.getCustomer(customerId),
    adminService.getOrders({ customerIds: [customerId] }),
    adminService.getReservations(),
    adminService.getPayments(),
  ]);
  if (!customer) notFound();
  const customerReservations = reservations.filter((reservation) => reservation.customerId === customer.id);
  const customerPayments = payments.filter((payment) => payment.customerId === customer.id);
  return (
    <AdminPage
      eyebrow="Clientes"
      title={customer.name}
      description={`Cadastro demonstrativo desde ${formatDateTime(customer.createdAt)}. Contato e histórico exibidos apenas para contexto operacional.`}
      metrics={[
        { label: "Pedidos", value: formatNumber(customer.orderCount) },
        { label: "Total gasto", value: formatCurrency(customer.totalSpent), tone: "success" },
        { label: "Ticket médio", value: formatCurrency(customer.averageTicket) },
        { label: "Última compra", value: customer.lastOrderAt ? formatDateTime(customer.lastOrderAt) : "Sem compras" },
      ]}
    >
      <DemoDataNotice />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="space-y-5">
          <AdminSection title="Pedidos do cliente">
            <ResourceList
              caption="Pedidos do cliente"
              searchPlaceholder="Buscar pedido"
              fields={[{ key: "number", label: "Pedido" }, { key: "date", label: "Data" }, { key: "status", label: "Status", format: "status" }, { key: "total", label: "Total" }]}
              records={orders.map((order) => ({ id: order.id, href: `/admin/pedidos/${order.id}`, values: { number: order.number, date: formatDateTime(order.createdAt), status: getStatusLabel(ORDER_STATUS_LABELS, order.status), total: formatCurrency(order.totals.total) } }))}
            />
          </AdminSection>
          <AdminSection title="Relacionamento" description="Reservas e pagamentos vinculados ao cadastro demonstrativo.">
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg bg-admin-surface-muted p-4"><dt className="text-sm text-admin-muted">Reservas</dt><dd className="mt-1 text-xl font-bold">{formatNumber(customerReservations.length)}</dd></div>
              <div className="rounded-lg bg-admin-surface-muted p-4"><dt className="text-sm text-admin-muted">Pagamentos</dt><dd className="mt-1 text-xl font-bold">{formatNumber(customerPayments.length)}</dd></div>
              <div className="rounded-lg bg-admin-surface-muted p-4"><dt className="text-sm text-admin-muted">Perfil de frequência</dt><dd className="mt-1 font-bold">{customer.orderCount > 1 ? "Recorrente" : customer.orderCount === 1 ? "Novo" : "Sem compras"}</dd></div>
              <div className="rounded-lg bg-admin-surface-muted p-4"><dt className="text-sm text-admin-muted">Cupons utilizados</dt><dd className="mt-1 font-bold">Sem vínculo nos mocks</dd></div>
            </dl>
          </AdminSection>
        </div>
        <div className="space-y-5">
          <AdminSection title="Contato e preferências">
            <dl className="space-y-4 text-sm">
              <Detail label="Telefone" value={customer.phone} />
              <Detail label="E-mail" value={customer.email ?? "Não informado"} />
              <Detail label="Status" value={customer.status === "ACTIVE" ? "Ativo" : customer.status === "INACTIVE" ? "Inativo" : "Bloqueado"} />
              <Detail label="Marketing" value={customer.marketingConsent ? "Autorizado" : "Não autorizado"} />
            </dl>
          </AdminSection>
          <AdminSection title="Endereços">
            <ul className="space-y-3 text-sm">{customer.addresses.map((address) => <li key={address.id} className="rounded-lg border border-admin-border p-3"><strong>{address.label}{address.primary ? " · Principal" : ""}</strong><p className="mt-1 leading-6 text-admin-muted">{address.street}, {address.number} · {address.neighborhood}<br />{address.city}/{address.state} · {address.postalCode}</p></li>)}</ul>
          </AdminSection>
          <AdminSection title="Observação interna"><p className="text-sm leading-6 text-admin-muted">{customer.internalNotes ?? "Nenhuma observação interna registrada."}</p></AdminSection>
        </div>
      </div>
    </AdminPage>
  );
}

function Detail({ label, value }: { label: string; value: string }) { return <div><dt className="font-medium text-admin-muted">{label}</dt><dd className="mt-1 font-semibold text-admin-text">{value}</dd></div>; }
