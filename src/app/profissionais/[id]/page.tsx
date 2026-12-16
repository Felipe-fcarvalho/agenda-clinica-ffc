import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { WorkingHoursForm } from "@/components/admin/WorkingHoursForm";
import { getClinic } from "@/lib/clinic";
import { formatMinutes, WEEKDAYS } from "@/lib/time";
import { db } from "@/prisma/db";
import {
  addWorkingHours,
  removeWorkingHours,
  saveProfessionalServices,
} from "./actions";
import { requireAdmin } from "@/lib/session";

const DISPLAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

async function ProfessionalDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const professionalId = Number(id);
  if (!Number.isInteger(professionalId)) notFound();

  const clinic = await getClinic();
  const professional = await db.orm.public.Professional.where({
    id: professionalId,
    clinicId: clinic.id,
  }).first();
  if (!professional) notFound();

  const [services, links, hours] = await Promise.all([
    db.orm.public.Service.where({ clinicId: clinic.id, active: true })
      .orderBy((s) => s.name.asc())
      .all(),
    db.orm.public.ProfessionalService.where({ professionalId }).all(),
    db.orm.public.WorkingHours.where({ professionalId }).all(),
  ]);

  const selected = new Set(links.map((l) => l.serviceId));

  return (
    <>
      <Link
        href="/admin/profissionais"
        className="mb-4 inline-block text-zinc-400 hover:text-white"
      >
        ← Voltar
      </Link>
      <h1 className="text-3xl font-bold">{professional.name}</h1>
      {professional.specialty && (
        <p className="text-zinc-400">{professional.specialty}</p>
      )}

      <section aria-labelledby="servicos" className="mt-8">
        <h2 id="servicos" className="mb-3 text-xl font-semibold">
          Serviços que realiza
        </h2>
        {services.length === 0 ? (
          <p>Cadastre serviços primeiro.</p>
        ) : (
          <form
            action={saveProfessionalServices.bind(null, professionalId)}
            className="space-y-3"
          >
            {services.map((s) => (
              <label key={s.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="serviceId"
                  value={s.id}
                  defaultChecked={selected.has(s.id)}
                />
                <span>
                  {s.name} ({s.durationMinutes} min)
                </span>
              </label>
            ))}
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-zinc-700 px-5 py-2 font-semibold hover:bg-zinc-600"
            >
              Salvar serviços
            </button>
          </form>
        )}
      </section>

      <section aria-labelledby="horarios" className="mt-10">
        <h2 id="horarios" className="mb-3 text-xl font-semibold">
          Horários de trabalho
        </h2>

        <ul className="mb-6 space-y-2">
          {DISPLAY_ORDER.map((day) => {
            const ranges = hours
              .filter((h) => h.weekday === day)
              .sort((a, b) => a.startMinute - b.startMinute);

            return (
              <li key={day} className="rounded-lg bg-zinc-900 p-3">
                <p className="font-medium">{WEEKDAYS[day]}</p>
                {ranges.length === 0 ? (
                  <p className="text-sm text-zinc-500">Sem atendimento</p>
                ) : (
                  <ul className="mt-1 space-y-1">
                    {ranges.map((h) => (
                      <li
                        key={h.id}
                        className="flex items-center gap-3 text-sm"
                      >
                        <span>
                          {formatMinutes(h.startMinute)} às{" "}
                          {formatMinutes(h.endMinute)}
                        </span>
                        <form
                          action={removeWorkingHours.bind(
                            null,
                            professionalId,
                            h.id,
                          )}
                        >
                          <button
                            type="submit"
                            className="cursor-pointer text-red-400 underline"
                          >
                            Remover
                          </button>
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>

        <WorkingHoursForm action={addWorkingHours.bind(null, professionalId)} />
      </section>
    </>
  );
}

export default function ProfessionalPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main>
      <Suspense fallback={<p>Carregando...</p>}>
        <ProfessionalDetails params={params} />
      </Suspense>
    </main>
  );
}
