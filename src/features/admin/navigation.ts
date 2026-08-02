import type { AdminIconName } from "@/components/admin/ui/admin-icon";

export interface AdminNavigationItem {
  readonly label: string;
  readonly href: string;
  readonly icon: AdminIconName;
  readonly description?: string;
  readonly children?: readonly AdminNavigationChild[];
}

export interface AdminNavigationChild {
  readonly label: string;
  readonly href: string;
}

export interface AdminNavigationSection {
  readonly label: string;
  readonly items: readonly AdminNavigationItem[];
}

export const adminNavigation: readonly AdminNavigationSection[] = [
  {
    label: "Principal",
    items: [{ label: "Visão geral", href: "/admin", icon: "dashboard", description: "Dashboard operacional" }],
  },
  {
    label: "Operação",
    items: [
      {
        label: "Pedidos",
        href: "/admin/pedidos",
        icon: "orders",
        children: [
          { label: "Todos os pedidos", href: "/admin/pedidos" },
          { label: "Kanban", href: "/admin/pedidos/kanban" },
        ],
      },
      { label: "Cozinha", href: "/admin/cozinha", icon: "kitchen" },
      { label: "Entregas", href: "/admin/entregas", icon: "delivery" },
      {
        label: "Reservas",
        href: "/admin/reservas",
        icon: "reservations",
        children: [
          { label: "Lista", href: "/admin/reservas" },
          { label: "Calendário", href: "/admin/reservas/calendario" },
        ],
      },
    ],
  },
  {
    label: "Gestão",
    items: [
      {
        label: "Cardápio",
        href: "/admin/cardapio",
        icon: "menu",
        children: [
          { label: "Visão geral", href: "/admin/cardapio" },
          { label: "Produtos", href: "/admin/cardapio/produtos" },
          { label: "Categorias", href: "/admin/cardapio/categorias" },
          { label: "Tamanhos e opções", href: "/admin/cardapio/opcoes" },
          { label: "Combos", href: "/admin/cardapio/combos" },
          { label: "Disponibilidade", href: "/admin/cardapio/disponibilidade" },
        ],
      },
      {
        label: "Estoque",
        href: "/admin/estoque",
        icon: "inventory",
        children: [
          { label: "Visão geral", href: "/admin/estoque" },
          { label: "Movimentações", href: "/admin/estoque/movimentacoes" },
          { label: "Alertas", href: "/admin/estoque/alertas" },
        ],
      },
      { label: "Clientes", href: "/admin/clientes", icon: "customers" },
      {
        label: "Pagamentos",
        href: "/admin/pagamentos",
        icon: "payments",
        children: [
          { label: "Visão geral", href: "/admin/pagamentos" },
          { label: "Transações", href: "/admin/pagamentos/transacoes" },
          { label: "Estornos", href: "/admin/pagamentos/estornos" },
        ],
      },
      { label: "Cupons", href: "/admin/cupons", icon: "coupons" },
    ],
  },
  {
    label: "Empresa",
    items: [
      {
        label: "Unidades",
        href: "/admin/unidades",
        icon: "stores",
        children: [
          { label: "Visão geral", href: "/admin/unidades" },
          { label: "Horários", href: "/admin/unidades/horarios" },
          { label: "Áreas de entrega", href: "/admin/unidades/areas-entrega" },
          { label: "Mesas", href: "/admin/unidades/mesas" },
        ],
      },
      {
        label: "Funcionários",
        href: "/admin/funcionarios",
        icon: "users",
        children: [
          { label: "Equipe", href: "/admin/funcionarios" },
          { label: "Cargos", href: "/admin/funcionarios/cargos" },
          { label: "Permissões", href: "/admin/funcionarios/permissoes" },
        ],
      },
      {
        label: "Relatórios",
        href: "/admin/relatorios",
        icon: "reports",
        children: [
          { label: "Central", href: "/admin/relatorios" },
          { label: "Vendas", href: "/admin/relatorios/vendas" },
          { label: "Produtos", href: "/admin/relatorios/produtos" },
          { label: "Clientes", href: "/admin/relatorios/clientes" },
          { label: "Pagamentos", href: "/admin/relatorios/pagamentos" },
        ],
      },
    ],
  },
  {
    label: "Sistema",
    items: [
      { label: "Notificações", href: "/admin/notificacoes", icon: "bell" },
      { label: "Auditoria", href: "/admin/auditoria", icon: "audit" },
      { label: "Configurações", href: "/admin/configuracoes", icon: "settings" },
    ],
  },
] as const;

export function isAdminNavigationActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}
