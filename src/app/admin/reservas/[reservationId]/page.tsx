import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminPage, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { ReservationDetail } from "@/components/admin/reservations/reservation-detail";
import { adminService } from "@/features/admin/services/admin-service";
import { formatDateTime } from "@/features/admin/utils/format";

export const metadata: Metadata = { title: "Detalhe da reserva" };

export default async function ReservationDetailPage({ params }: { readonly params: Promise<{ reservationId: string }> }) {
  const { reservationId } = await params;
  const [reservation, units] = await Promise.all([adminService.getReservation(reservationId), adminService.getUnits()]);
  if (!reservation) notFound();
  const unit = units.find((candidate) => candidate.id === reservation.unitId);
  const tables = unit?.tables ?? [];

  return (
    <AdminPage
      eyebrow="Reservas"
      title={`${reservation.code} · ${reservation.customerName}`}
      description={`Reserva demonstrativa para ${formatDateTime(reservation.startsAt)}, com ${reservation.partySize} pessoas.`}
    >
      <DemoDataNotice>As ações deste detalhe alteram somente o estado local. Confirmação real, comunicação e auditoria dependerão do backend.</DemoDataNotice>
      <ReservationDetail initialReservation={reservation} tables={tables} unitName={unit?.name ?? "Unidade não localizada"} />
    </AdminPage>
  );
}
