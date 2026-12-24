import { bookAppointment } from "@/app/agendar/actions";
import { getAvailableSlots, MAX_DAYS_AHEAD } from "@/lib/availability";
import { getClinic } from "@/lib/clinic";
import { requireUser } from "@/lib/session";
import { addDays, todayString } from "@/lib/slots";
import { formatMinutes } from "@/lib/time";
import { db } from "@/prisma/db";

type Props = {
  searchParams: Promise<{
    servico?: string;
    profissional?: string;
    data?: string;
    erro?: string;
  }>;
};

const fieldClass = "rounded-lg bg-zinc-900 px-3 py-2";

export async function BookingFlow({ searchParams }: Props) {
  await requireUser();
  const { servico, profissional, data, erro } = await searchParams;
  const clinic = await getClinic();

  const services = await db.orm.public.Service
    .where({ clinicId: clinic.id, active: true })
    .orderBy((service) => service.name.asc())
    .all();
  const service = services.find((item) => item.id === Number(servico));

  let professionals: { id: number; name: string }[] = [];
  if (service) {
    const links = await db.orm.public.ProfessionalService
      .where({ serviceId: service.id })
      .all();
    const linkedProfessionalIds = new Set(
      links.map((link) => link.professionalId),
    );
    const allProfessionals = await db.orm.public.Professional
      .where({ clinicId: clinic.id, active: true })
      .orderBy((professional) => professional.name.asc())
      .all();
    professionals = allProfessionals.filter((professional) =>
      linkedProfessionalIds.has(professional.id),
    );
  }

  const selectedProfessional = professionals.find(
    (item) => item.id === Number(profissional),
  );
  const today = todayString();
  const maxDate = addDays(today, MAX_DAYS_AHEAD);
  const availability =
    service && selectedProfessional && data
      ? await getAvailableSlots({
          professionalId: selectedProfessional.id,
          serviceId: service.id,
          date: data,
        })
      : null;

  return (
    <>
      {erro === "indisponivel" && (
        <p role="alert" className="mb-4 text-red-400">
          Esse horário acabou de ser ocupado. Escolha outro.
        </p>
      )}
      {erro === "dados" && (
        <p role="alert" className="mb-4 text-red-400">
          Não foi possível processar o pedido. Tente de novo.
        </p>
      )}

      <form
        action="/agendar"
        method="get"
        className="mb-8 flex flex-wrap items-end gap-3"
      >
        <div>
          <label
            htmlFor="servico"
            className="mb-1 block text-sm font-medium"
          >
            Serviço
          </label>
          <select
            id="servico"
            name="servico"
            defaultValue={service?.id ?? ""}
            className={fieldClass}
          >
            <option value="">Escolha...</option>
            {services.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.durationMinutes} min)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="profissional"
            className="mb-1 block text-sm font-medium"
          >
            Profissional
          </label>
          <select
            id="profissional"
            name="profissional"
            defaultValue={selectedProfessional?.id ?? ""}
            className={fieldClass}
          >
            <option value="">
              {service ? "Escolha..." : "Escolha o serviço antes"}
            </option>
            {professionals.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="data" className="mb-1 block text-sm font-medium">
            Data
          </label>
          <input
            id="data"
            name="data"
            type="date"
            min={today}
            max={maxDate}
            defaultValue={data ?? ""}
            className={fieldClass}
          />
        </div>

        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-zinc-700 px-5 py-2 font-semibold hover:bg-zinc-600"
        >
          Ver horários
        </button>
      </form>

      {service && selectedProfessional && data && !availability && (
        <p>Escolha uma data válida, de hoje até {maxDate}.</p>
      )}

      {availability && (
        <section aria-labelledby="horarios">
          <h2 id="horarios" className="mb-3 text-xl font-semibold">
            Horários livres
          </h2>
          {availability.slots.length === 0 ? (
            <p>Sem horários livres neste dia. Tente outra data.</p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {availability.slots.map((minute) => (
                <li key={minute}>
                  <form action={bookAppointment}>
                    <input
                      type="hidden"
                      name="serviceId"
                      value={service?.id ?? ""}
                    />
                    <input
                      type="hidden"
                      name="professionalId"
                      value={selectedProfessional?.id ?? ""}
                    />
                    <input type="hidden" name="date" value={data ?? ""} />
                    <input
                      type="hidden"
                      name="startMinute"
                      value={minute}
                    />
                    <button
                      type="submit"
                      className="cursor-pointer rounded-lg bg-zinc-800 px-4 py-2 hover:bg-zinc-600"
                    >
                      {formatMinutes(minute)}
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
