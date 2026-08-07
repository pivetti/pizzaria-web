import { AdminPage, AdminSection, DemoDataNotice } from "@/components/admin/modules/admin-page";
import { adminService } from "@/features/admin/services/admin-service";
import { formatDate, formatDateTime } from "@/features/admin/utils/format";

export const metadata = { title: "Horários das unidades" };
const weekdays = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

export default async function BusinessHoursPage() {
  const units = await adminService.getUnits();
  return (
    <AdminPage eyebrow="Unidades" title="Horários" description="Consulte períodos de atendimento, dias fechados e horários especiais por unidade.">
      <DemoDataNotice>Alterações de horário ainda não são persistidas. Pausas e feriados futuros exigirão validação no servidor.</DemoDataNotice>
      <div className="grid gap-5 xl:grid-cols-2">
        {units.map((unit) => (
          <AdminSection
            key={unit.id}
            title={unit.name}
            description={unit.temporarilyPausedUntil ? `Pedidos pausados até ${formatDateTime(unit.temporarilyPausedUntil)}` : "Operação normal"}
          >
            <div className="space-y-2">
              {unit.businessHours.map((hours) => (
                <div key={hours.id} className="grid min-h-12 grid-cols-1 items-center gap-1 rounded-lg border border-admin-border px-3 py-2 text-sm sm:grid-cols-[8rem_1fr] sm:gap-3">
                  <strong>{weekdays[hours.weekday]}</strong>
                  <span className={hours.closed ? "font-semibold text-danger" : "text-admin-muted"}>{hours.closed ? "Fechado" : hours.periods.map((period) => `${period.opensAt}–${period.closesAt}`).join(" · ")}</span>
                </div>
              ))}
            </div>
            {unit.specialHours.length > 0 && (
              <div className="mt-5 border-t border-admin-border pt-4">
                <h3 className="text-sm font-semibold">Horários especiais</h3>
                {unit.specialHours.map((special) => (
                  <p key={special.id} className="mt-2 text-sm text-admin-muted">{formatDate(special.date, "UTC")} · {special.label}: {special.closed ? "Fechado" : special.periods.map((period) => `${period.opensAt}–${period.closesAt}`).join(" · ")}</p>
                ))}
              </div>
            )}
          </AdminSection>
        ))}
      </div>
    </AdminPage>
  );
}
