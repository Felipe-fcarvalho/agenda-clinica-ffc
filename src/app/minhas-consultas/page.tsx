import Link from "next/link";
import { Suspense } from "react";
import { cancelAppointment } from "@/app/agendar/actions";
import { getClinic } from "@/lib/clinic";
import { requireUser } from "@/lib/session";
import { db } from "@/prisma/db";

const dateTime = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  dateStyle: "full",
  timeStyle: "short",
});

const STATUS: Record<string, string> = {
  scheduled: "Agendada",
  cancelled: "Cancelada",
  completed: "Concluída",
};

async function MyAppointments({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const session = await requireUser();
  const { erro } = await searchParams;
  const clinic = await getClinic();

  const appointments = await db.orm.public.Appointment
    .where({ clientId: session.user.id })
    .orderBy((appointment) => appointment.startsAt.desc())
    .all();

  const [services, professionals] = await Promise.all([
    db.orm.public.Service.where({ clinicId: clinic.id }).all(),
    db.orm.public.Professional.where({ clinicId: clinic.id }).all(),
  ]);
  const serviceName = new Map(services.map((service) => [service.id, service.name]));
  const professionalName = new Map(
    professionals.map((professional) => [professional.id, professional.name]),
  );
  const now = new Date();

  return (
    <>
      {erro === "prazo" && (
        <p role="alert" className="mb-4 text-red-400">
          Cancelamentos só são aceitos com pelo menos 2 horas de antecedência.
        </p>
      )}
      {appointments.length === 0 ? (
        <p>
          Você ainda não tem consultas.{" "}
          <Link href="/agendar" className="underline">
            Agendar agora
          </Link>
        </p>
      ) : (
        <ul className="space-y-3">
          {appointments.map((appointment) => (
            <li
              key={appointment.id}
              className="flex items-center justify-between rounded-lg bg-zinc-900 p-4"
            >
              <div>
                <p className="font-semibold">
                  {serviceName.get(appointment.serviceId)} com{" "}
                  {professionalName.get(appointment.professionalId)}
                </p>
                <p className="text-sm text-zinc-400">
                  {dateTime.format(appointment.startsAt)} ·{" "}
                  {STATUS[appointment.status] ?? appointment.status}
                </p>
              </div>
              {appointment.status === "scheduled" &&
                appointment.startsAt > now && (
                  <form
                    action={cancelAppointment.bind(null, appointment.id)}
                  >
                    <button
                      type="submit"
                      className="cursor-pointer text-red-400 underline"
                    >
                      Cancelar
                    </button>
                  </form>
                )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function MinhasConsultasPage({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="mb-6 text-3xl font-bold">Minhas consultas</h1>
      <Suspense fallback={<p>Carregando...</p>}>
        <MyAppointments searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
