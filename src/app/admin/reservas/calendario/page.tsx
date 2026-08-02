import type { Metadata } from "next";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ReservationManager } from "@/components/admin/reservations/reservation-manager";
import { Button } from "@/components/admin/ui";
import { adminService } from "@/features/admin/services/admin-service";
import { resolveAdminUnit, withAdminUnit } from "@/features/admin/utils/admin-unit";

export const metadata: Metadata = { title: "Calendário de reservas" };

export default async function ReservationsCalendarPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const [reservations, units] = await Promise.all([adminService.getReservations(), adminService.getUnits()]);
  const unitId = resolveAdminUnit(params.unit, units);
  const tables = units.flatMap((unit) => unit.tables);
  return (
    <AdminPage
      eyebrow="Reservas"
      title="Calendário de reservas"
      description="Agenda leve em visões de semana, dia e lista, sem dependência de biblioteca externa."
      actions={<Button href={withAdminUnit("/admin/reservas", unitId)}>Voltar à lista</Button>}
    >
      <DemoDataNotice>A agenda usa datas fixas do conjunto demonstrativo. Alterações locais são descartadas ao sair ou recarregar.</DemoDataNotice>
      <ReservationManager reservations={reservations} units={units} tables={tables} initialView="WEEK" initialUnitId={unitId === "all" ? undefined : unitId} />
    </AdminPage>
  );
}
