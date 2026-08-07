import type { Metadata } from "next";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ReservationManager } from "@/components/admin/reservations/reservation-manager";
import { Button } from "@/components/admin/ui";
import { adminService } from "@/features/admin/services/admin-service";
import { formatNumber } from "@/features/admin/utils/format";
import { resolveAdminUnit, withAdminUnit } from "@/features/admin/utils/admin-unit";

export const metadata: Metadata = { title: "Reservas" };

export default async function ReservationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const [reservations, units] = await Promise.all([adminService.getReservations(), adminService.getUnits()]);
  const unitId = resolveAdminUnit(params.unit, units);
  const scopedReservations = unitId === "all" ? reservations : reservations.filter((reservation) => reservation.unitId === unitId);
  const tables = units.flatMap((unit) => unit.tables);
  const today = scopedReservations.filter((reservation) => reservation.startsAt.startsWith("2026-07-25"));
  const active = scopedReservations.filter((reservation) => !["COMPLETED", "NO_SHOW", "CANCELED"].includes(reservation.status));

  return (
    <AdminPage
      eyebrow="Operação"
      title="Reservas"
      description="Consulte a agenda, confirme clientes, organize mesas e acompanhe o atendimento em diferentes visualizações."
      actions={<Button href={withAdminUnit("/admin/reservas/calendario", unitId)}>Abrir calendário</Button>}
      metrics={[
        { label: "Reservas de hoje", value: formatNumber(today.length) },
        { label: "Aguardando confirmação", value: formatNumber(scopedReservations.filter((reservation) => reservation.status === "PENDING").length), tone: "warning" },
        { label: "Ativas", value: formatNumber(active.length), tone: "primary" },
        { label: "Pessoas previstas hoje", value: formatNumber(today.reduce((total, reservation) => total + reservation.partySize, 0)) },
      ]}
    >
      <DemoDataNotice>Confirmações, trocas de mesa, notas e cancelamentos ficam apenas nesta sessão. Nenhum cliente real é contatado.</DemoDataNotice>
      <ReservationManager reservations={reservations} units={units} tables={tables} initialView="LIST" initialUnitId={unitId === "all" ? undefined : unitId} />
    </AdminPage>
  );
}
